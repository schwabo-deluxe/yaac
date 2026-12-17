"""The HA texts (strings.json, translations/en.json, translations/de.json) are complete."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

BASE = Path(__file__).parent.parent / "custom_components" / "yaac"


def _load(name: str) -> dict[str, Any]:
    return json.loads((BASE / name).read_text(encoding="utf-8"))


def _flat(tree: dict[str, Any], prefix: str = "") -> dict[str, str]:
    out: dict[str, str] = {}
    for key, value in tree.items():
        if isinstance(value, dict):
            out.update(_flat(value, f"{prefix}{key}."))
        else:
            out[f"{prefix}{key}"] = value
    return out


def test_en_is_strings_json() -> None:
    assert _load("translations/en.json") == _load("strings.json")


def test_de_has_every_text_with_the_same_placeholders() -> None:
    en, de = _flat(_load("strings.json")), _flat(_load("translations/de.json"))
    assert set(en) == set(de)
    for key, text in en.items():
        assert de[key].strip(), key
        assert set(re.findall(r"\{(\w+)\}", text)) == set(re.findall(r"\{(\w+)\}", de[key])), key


def test_every_translation_key_in_the_code_has_a_text() -> None:
    known = set(_load("strings.json")["exceptions"])
    used = set()
    for path in BASE.glob("*.py"):
        used |= set(re.findall(r'translation_key="(\w+)"', path.read_text(encoding="utf-8")))
    assert used and used <= known, used - known


def _code() -> dict[str, str]:
    return {p.stem: p.read_text(encoding="utf-8") for p in BASE.glob("*.py")}


def test_every_entity_name_and_icon_has_a_text() -> None:
    strings, icons = _load("strings.json")["entity"], _load("icons.json")["entity"]
    used: dict[str, set[str]] = {}
    for platform in ("sensor", "switch", "number"):
        keys = set(re.findall(r'_attr_translation_key = "(\w+)"', _code()[platform]))
        if platform == "number":  # the hand value number is named like the hand value switch
            assert keys == {"hand_value"}
        used[platform] = keys
    used["switch"] |= {
        "hand",
        "hand_value",
        "central_lock",
        "central_wind",
        "central_frost",
        "central_rain",
        "central_shade_off",
        "central_light_auto",
    }
    used["number"] |= {"central_pos", "central_ofs"}
    used["button"] = {
        "central_up",
        "central_down",
        "central_auto",
        "central_shade_now",
        "central_reset",
        "central_lamp_resume",
        "central_lamp_save",
    }
    used["select"] = set(re.findall(r'_attr_translation_key = "(\w+)"', _code()["select"]))
    assert used["select"] == {"block_select"}
    for platform, keys in used.items():
        assert keys <= set(strings[platform]), platform
        assert set(icons[platform]) == set(strings[platform]), platform
    assert {k: set(v) for k, v in strings.items()} == {
        "sensor": {"load", "remote_status", "heartbeat"},
        "switch": {
            "hand",
            "hand_value",
            "central_lock",
            "central_wind",
            "central_frost",
            "central_rain",
            "central_shade_off",
            "central_light_auto",
        },
        "number": {"hand_value", "central_pos", "central_ofs"},
        "button": {
            "central_up",
            "central_down",
            "central_auto",
            "central_shade_now",
            "central_reset",
            "central_lamp_resume",
            "central_lamp_save",
        },
        "select": {"block_select"},
    }
    assert "{name}" in strings["switch"]["hand"]["name"]


def test_issues_selector_and_options_have_texts() -> None:
    strings = _load("strings.json")
    code = _code()
    assert set(strings["issues"]) == {
        "plan_error",
        "plan_fallback",
        "store_empty_backup",
        "ref_disabled",
        "ref_stopped",
        "ref_error",
        "ref_no_publisher",
        "verify_failed",
        "ask",
        "ask_titled",
        "shelly_stopped",
        "shelly_outdated",
        "shelly_actuator",
        "shelly_ble",
        "shelly_fallback",
        "shelly_unreachable",
        "central_plan_stopped",
        "central_missing_target",
        "central_house_mode_stopped",
        "central_house_mode_twice",
    }
    assert 'VERIFY_KEY = "verify_failed"' in code["issues"]
    text = strings["issues"]["verify_failed"]
    assert set(re.findall(r"\{(\w+)\}", text["title"] + text["description"])) == {
        "plan",
        "block",
        "entity",
        "wanted",
        "shown",
    }
    for key in ("shelly_stopped", "shelly_outdated", "shelly_actuator", "shelly_ble"):
        assert f'ISSUE_{key.split("_")[1].upper()} = "{key}"' in code["shelly_provision"]
        text = strings["issues"][key]
        # a fixable issue has its text in the fix flow (hassfest: description and fix_flow exclude each other)
        body = (
            text["fix_flow"]["step"]["confirm"]["description"]
            if "fix_flow" in text
            else text["description"]
        )
        assert "description" not in text or "fix_flow" not in text
        found = set(re.findall(r"\{(\w+)\}", text["title"] + body))
        assert found == ({"role", "channels"} if key == "shelly_actuator" else {"role"})
    for key in ("shelly_fallback", "shelly_unreachable"):
        assert f'= "{key}"' in code["shelly_fallback"]
        text = strings["issues"][key]
        assert set(re.findall(r"\{(\w+)\}", text["title"] + text["description"])) == {
            "role",
            "since",
        }
    assert 'f"plan_{state.status}"' in code["issues"]
    assert 'f"ref_{problem.reason}"' in code["issues"]
    for key in ("ref_disabled", "ref_stopped", "ref_error", "ref_no_publisher"):
        text = strings["issues"][key]
        assert set(re.findall(r"\{(\w+)\}", text["title"] + text["description"])) == {
            "name",
            "plans",
            "publisher",
        } - ({"publisher"} if key == "ref_no_publisher" else set()), key
    assert 'ASK_ISSUE_KEYS = ("ask", "ask_titled")' in code["ha_io"]
    for key in ("ask", "ask_titled"):  # questions of ASK blocks: fixable, the flow asks
        issue = strings["issues"][key]
        flow = issue["fix_flow"]
        assert set(flow["abort"]) == {"question_changed", "not_waiting"}
        assert flow["step"]["init"]["description"] == "{message}"
        assert set(re.findall(r"\{(\w+)\}", issue["title"])) <= {"title"}
    for key in ("plan_error", "plan_fallback"):
        text = strings["issues"][key]
        assert set(re.findall(r"\{(\w+)\}", text["description"])) <= {
            "plan",
            "error",
            "rev",
            "fallback_rev",
        }
    modes = set(re.findall(r'EXPOSE_DEVICE_\w+ = "(\w+)"', code["const"]))
    assert modes == set(strings["selector"]["expose_device"]["options"]) == {"none", "plan", "yaac"}
    init = strings["options"]["step"]["init"]
    assert (
        set(init["data"])
        == set(init["data_description"])
        == {
            "dev_only_test_entities",
            "expose_device",
            "diagnostics_plans",
            "event_log_entries",
            "event_log_mb",
            "hand_max_h",
            "allow_code",
            "allow_imports",
            "remote_status",
            "notify_plan_problems",
            "notify_services",
            "shelly_auto_update",
        }
    )
    outdated = strings["issues"]["shelly_outdated"]["fix_flow"]
    assert set(outdated["step"]["confirm"]) == {"title", "description"}
    assert set(outdated["abort"]) == {"unknown_role", "update_failed"}
    imports = strings["options"]["step"]["imports"]
    assert set(imports["data"]) == set(imports["data_description"]) == {"confirm"}
    assert {"title", "description"} <= set(imports)
    assert set(strings["options"]["step"]) == {"init", "imports", "remote"}
    remote = strings["options"]["step"]["remote"]
    fields = set(re.findall(r'CONF_REMOTE_\w+ = "(remote_\w+)"', code["const"]))
    assert set(remote["data"]) == set(remote["data_description"]) == fields
    assert len(fields) == 6
    flow_errors = set(re.findall(r'\] = "(\w+)"', code["config_flow"]))
    assert flow_errors == set(strings["options"]["error"]) == {"url_https", "empty", "secret_short"}
    sensor = strings["entity"]["sensor"]["remote_status"]
    assert set(sensor["state"]) == {"disabled", "pending", "ok", "error"}
    assert '"disabled", "pending", "ok", "error"' in code["sensor"]
    assert set(_load("icons.json")["services"]) == set(strings["services"])
    assert set(strings["services"]) == {
        "reload",
        "backup_plans",
        "restore_plans",
        "shelly_provision",
        "shelly_replace",
        "shelly_check",
        "shelly_export",
        "set_house_mode",
        "house_mode_auto",
    }
    services = (BASE / "services.yaml").read_text(encoding="utf-8")
    for name in strings["services"]:
        assert f"{name}:" in services, name
    assert set(strings["services"]["restore_plans"]["fields"]) == {"file"}
    # every field in services.yaml has a text and vice versa
    for name, text in strings["services"].items():
        block = re.search(rf"^{name}:\n((?:[ \t]+.*\n|\n)*)", services + "\n", re.M)
        assert block is not None, name
        fields = set(re.findall(r"^    (\w+):", block.group(1), re.M))
        assert fields == set(text.get("fields") or {}), name
