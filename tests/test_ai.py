"""Tests for app/ai.py and POST /api/chat/prompt: the server only builds the prompt.

The visitor's browser sends it to the vendor with their own key, so everything here is pure:
no key, no network.
"""

import pytest
from fastapi.testclient import TestClient

from app import ai
from app.main import app

_PAGE = {"citation": "בראשית א", "text": "בראשית ברא אלהים את השמים ואת הארץ"}
_QUESTION = [{"role": "user", "content": "what does the first verse teach?"}]


class TestBuildChatPrompt:
    def test_grounds_the_chat_in_the_open_chapter(self):
        prompt = ai.build_chat_prompt(_PAGE, "", "he", _QUESTION)

        assert "בראשית א" in prompt.system
        assert "ברא אלהים" in prompt.system
        assert prompt.messages == _QUESTION

    def test_says_so_when_no_chapter_is_open(self):
        prompt = ai.build_chat_prompt(None, "", "he", _QUESTION)

        assert "No chapter is open" in prompt.system

    def test_names_the_selected_passage_only_when_there_is_one(self):
        selected = ai.build_chat_prompt(_PAGE, "ברא", "he", _QUESTION)
        blank = ai.build_chat_prompt(_PAGE, "   ", "he", _QUESTION)

        assert "selected this passage: ברא" in selected.system
        assert "selected this passage" not in blank.system

    def test_caps_the_chapter_and_the_selection(self):
        long_text = " ".join(f"w{i}" for i in range(ai.MAX_PAGE_WORDS + 50))
        long_selection = " ".join(f"s{i}" for i in range(ai.MAX_SELECTION_WORDS + 50))

        system = ai.build_chat_prompt(
            {"citation": "c", "text": long_text}, long_selection, "he", _QUESTION
        ).system

        assert f"w{ai.MAX_PAGE_WORDS - 1}" in system
        assert f"w{ai.MAX_PAGE_WORDS} " not in system
        assert f"s{ai.MAX_SELECTION_WORDS - 1}" in system
        assert f"s{ai.MAX_SELECTION_WORDS} " not in system

    def test_keeps_only_the_newest_turns(self):
        history = [
            {"role": "user" if i % 2 == 0 else "assistant", "content": f"t{i}"}
            for i in range(ai.MAX_HISTORY_TURNS + 6)
        ]

        messages = ai.build_chat_prompt(None, "", "he", history).messages

        assert [m["content"] for m in messages] == [
            f"t{i}" for i in range(6, ai.MAX_HISTORY_TURNS + 6)
        ]

    def test_sends_any_role_but_assistant_as_user(self):
        history = [{"role": "system", "content": "x"}, {"role": "assistant", "content": "y"}]

        roles = [m["role"] for m in ai.build_chat_prompt(None, "", "he", history).messages]

        assert roles == ["user", "assistant"]

    @pytest.mark.parametrize(
        ("locale", "language"), [("en", "English"), ("fr", "French"), ("xx", "Hebrew")]
    )
    def test_writes_in_the_requested_language_and_names_the_search_marker(self, locale, language):
        system = ai.build_chat_prompt(None, "", locale, _QUESTION).system

        assert f"write your own words in {language}" in system
        assert ai.SEARCH_MARKER in system


class TestChatPromptEndpoint:
    @pytest.fixture
    def client(self):
        return TestClient(app)

    def test_returns_the_prompt_with_the_chapter(self, client):
        response = client.post(
            "/api/chat/prompt",
            json={
                "locale": "en",
                "page": _PAGE,
                "selection": "ברא",
                "history": [{"role": "user", "content": "why?"}],
            },
        )

        assert response.status_code == 200
        body = response.json()
        assert "בראשית א" in body["system"]
        assert body["messages"] == [{"role": "user", "content": "why?"}]

    def test_answers_a_chat_without_a_chapter(self, client):
        response = client.post(
            "/api/chat/prompt", json={"history": [{"role": "user", "content": "hello"}]}
        )

        assert response.status_code == 200
        assert "No chapter is open" in response.json()["system"]

    @pytest.mark.parametrize(
        "body",
        [
            pytest.param({"history": []}, id="no question"),
            pytest.param(
                {"history": [{"role": "user", "content": "x"}], "apiKey": "k"},
                id="a key (an unknown field) is rejected",
            ),
            pytest.param(
                {
                    "history": [{"role": "user", "content": "x"}],
                    "page": {"citation": "c", "text": "t", "extra": 1},
                },
                id="an unknown page field",
            ),
            pytest.param(
                {"history": [{"role": "user", "content": "x"}], "selection": "s" * 4001},
                id="a selection over the cap",
            ),
            pytest.param(
                {
                    "history": [
                        {"role": "user", "content": "x"} for _ in range(ai.MAX_HISTORY_TURNS + 1)
                    ]
                },
                id="more history turns than a chat can produce",
            ),
        ],
    )
    def test_rejects_an_invalid_body(self, client, body):
        assert client.post("/api/chat/prompt", json=body).status_code == 422


_GROUPS = [
    {
        "query": "אברהם",
        "results": [
            {"citation": "בראשית י״ב:א׳", "text": "וַיֹּאמֶר ה׳ אֶל אַבְרָם"},
            {"citation": "בראשית כ״ב:א׳", "text": "וַיְהִי אַחַר הַדְּבָרִים"},
        ],
    }
]


class TestBuildAnalysisPrompt:
    def test_puts_each_query_and_its_verses_in_the_first_user_turn(self):
        prompt = ai.build_analysis_prompt(_GROUPS, "en")
        assert [m["role"] for m in prompt.messages] == ["user"]
        content = prompt.messages[0]["content"]
        assert "Query: אברהם" in content
        assert "- (בראשית י״ב:א׳) וַיֹּאמֶר ה׳ אֶל אַבְרָם" in content

    def test_caps_the_groups_the_verses_and_each_verse_s_words(self):
        groups = [
            {"query": f"q{i}", "results": [{"citation": "c", "text": "w " * 200}] * 20}
            for i in range(ai.MAX_GROUPS + 2)
        ]
        content = ai.build_analysis_prompt(groups).messages[0]["content"]
        assert content.count("Query: ") == ai.MAX_GROUPS
        assert content.count("\n- (c)") == ai.MAX_GROUPS * ai.MAX_RESULTS_PER_GROUP
        assert len(content.split("\n")[1].split()) <= ai.VERSE_WORD_CAP + 2

    def test_appends_the_follow_up_history_after_the_verses(self):
        history = [
            {"role": "assistant", "content": "first answer"},
            {"role": "system", "content": "sent as user"},
        ]
        roles = [m["role"] for m in ai.build_analysis_prompt(_GROUPS, "he", history).messages]
        assert roles == ["user", "assistant", "user"]

    def test_keeps_only_the_first_history_turns(self):
        history = [{"role": "user", "content": str(i)} for i in range(ai.MAX_HISTORY_TURNS + 5)]
        messages = ai.build_analysis_prompt(_GROUPS, "he", history).messages
        assert len(messages) == 1 + ai.MAX_HISTORY_TURNS

    @pytest.mark.parametrize(
        ("locale", "language"),
        [("he", "Hebrew"), ("en", "English"), ("fr", "French"), ("xx", "Hebrew")],
    )
    def test_writes_in_the_requested_language(self, locale, language):
        assert f"in {language}." in ai.build_analysis_prompt(_GROUPS, locale).system


class TestAnalyzePromptEndpoint:
    @pytest.fixture(scope="class")
    @classmethod
    def client(cls):
        return TestClient(app)

    def test_returns_the_prompt_for_the_ticked_verses(self, client):
        response = client.post("/api/analyze/prompt", json={"groups": _GROUPS, "locale": "en"})
        body = response.json()
        assert response.status_code == 200
        assert "Query: אברהם" in body["messages"][0]["content"]
        assert "Tanakh" in body["system"]

    @pytest.mark.parametrize(
        "body",
        [
            pytest.param({"groups": []}, id="no groups"),
            pytest.param({"groups": _GROUPS * (ai.MAX_GROUPS + 1)}, id="too many groups"),
            pytest.param(
                {"groups": [{"query": "q", "results": [{"citation": "c", "text": "t"}] * 16}]},
                id="too many verses in a group",
            ),
            pytest.param(
                {"groups": _GROUPS, "apiKey": "sk-x"}, id="an unknown field, such as a key"
            ),
            pytest.param(
                {"groups": _GROUPS, "history": [{"role": "user", "content": "x"}] * 21},
                id="too much history",
            ),
        ],
    )
    def test_rejects_an_invalid_body(self, client, body):
        assert client.post("/api/analyze/prompt", json=body).status_code == 422
