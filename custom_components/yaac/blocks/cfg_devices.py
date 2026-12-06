"""Settings kinds of the device models and device blocks (building, heat pump, EV charger,
battery, SG Ready, multi-stage drive). Registered on import of ``cfg_schemas``. Must not import
homeassistant.

The defaults of ``building`` and ``heat_pump`` are the ones of ``engine.thermal``
(``BUILDING_DEFAULTS`` / ``HEAT_PUMP_DEFAULTS``); the tests keep them equal. Preset values are
typical examples, not data of a specific product.
"""

from __future__ import annotations

from typing import Any

from .cfg_schemas import Field, Schema, register_schema

BUILDING = register_schema(
    Schema(
        "building",
        ("envelope", "gains", "floor", "fit"),
        {
            "tau_h": Field("envelope", None, "h", 5, 2000),
            "k_h": Field("envelope", None, "K", 1, 500),
            "q_nom_w": Field("envelope", 8000.0, "W", 100, 100000),
            "k_s": Field("gains", 0.02, "K/(W/m²)", 0, 0.5),
            # the fits of real flats gave 12-20 K (internal gains and neighbours)
            "k_0": Field("gains", 2.0, "K", -10, 30),
            "tau_floor_h": Field("floor", 0.0, "h", 0, 24),
            "fit_date": Field("fit", ""),
            "fit_rmse": Field("fit", None, "K", 0, 10),
        },
        {
            "light": {"tau_h": 50.0, "k_h": 30.0},
            "medium": {"tau_h": 100.0, "k_h": 40.0},
            "heavy": {"tau_h": 180.0, "k_h": 45.0},
            # the houses of the heat_pump size presets hp_5kw … hp_14kw: q_nom_w = space-heating
            # load at -12 °C outside / 21 °C inside (90 % of the heat pump, the rest is hot
            # water), k_h = 21 + 12 - k_0 so that u = 1 holds 21 °C at -12 °C
            "house_5kw": {"tau_h": 200.0, "k_h": 31.0, "q_nom_w": 4500.0, "tau_floor_h": 1.5},
            "house_7kw": {"tau_h": 150.0, "k_h": 31.0, "q_nom_w": 6300.0, "tau_floor_h": 1.5},
            "house_10kw": {"tau_h": 110.0, "k_h": 31.0, "q_nom_w": 9000.0, "tau_floor_h": 1.5},
            "house_14kw": {"tau_h": 80.0, "k_h": 31.0, "q_nom_w": 12600.0, "tau_floor_h": 0.0},
        },
    )
)

HEAT_PUMP = register_schema(
    Schema(
        "heat_pump",
        ("capacity", "cop", "flow", "sg", "timing", "dhw", "buffer"),
        {
            "q_at_m7_w": Field("capacity", 6000.0, "W", 500, 50000),
            "q_at_p7_w": Field("capacity", 8000.0, "W", 500, 50000),
            "mod_min_pct": Field("capacity", 30.0, "%", 0, 100),
            "cop_mode": Field("cop", "carnot", options=("carnot", "curve")),
            "eta": Field("cop", 0.45, "", 0.1, 0.8),
            "cop_w35": Field("cop", ""),
            "cop_w55": Field("cop", ""),
            "cop_max": Field("cop", 7.0, "", 1, 15),
            "defrost_pct": Field("cop", 10.0, "%", 0, 50),
            "p_aux_w": Field("cop", 60.0, "W", 0, 1000),
            "p_standby_w": Field("cop", 15.0, "W", 0, 500),
            "flow_at_m12": Field("flow", 35.0, "°C", 20, 75),
            "flow_at_p15": Field("flow", 24.0, "°C", 15, 75),
            "boost_flow_k": Field("sg", 5.0, "K", 0, 20),
            "boost_dhw_k": Field("sg", 8.0, "K", 0, 30),
            "force_dhw_k": Field("sg", 12.0, "K", 0, 40),
            "force_heater_w": Field("sg", 0.0, "W", 0, 15000),
            "lock_catchup": Field(
                "sg", "integrate", options=("integrate", "reset", "aux_after_lock")
            ),
            "min_run_min": Field("timing", 10.0, "min", 0, 120),
            "min_off_min": Field("timing", 10.0, "min", 0, 120),
            "dhw_l": Field("dhw", 300.0, "l", 0, 2000),
            "dhw_set": Field("dhw", 48.0, "°C", 30, 75),
            "dhw_hyst": Field("dhw", 5.0, "K", 1, 20),
            "dhw_min": Field("dhw", 42.0, "°C", 20, 70),
            "dhw_loss_wk": Field("dhw", 2.0, "W/K", 0, 20),
            "dhw_kwh_day": Field("dhw", 6.0, "kWh", 0, 50),
            "t_cold": Field("dhw", 12.0, "°C", 0, 25),
            "buffer_l": Field("buffer", 0.0, "l", 0, 5000),
        },
        {
            "air_8kw_floor": {
                "q_at_m7_w": 6000.0,
                "q_at_p7_w": 8000.0,
                "eta": 0.45,
                "flow_at_m12": 35.0,
                "flow_at_p15": 24.0,
            },
            "air_12kw_radiators": {
                "q_at_m7_w": 9500.0,
                "q_at_p7_w": 12000.0,
                "eta": 0.42,
                "flow_at_m12": 55.0,
                "flow_at_p15": 35.0,
                "buffer_l": 200.0,
            },
            # sized by heat output at A-7/W35 incl. hot water (always size from DIN EN 12831;
            # these are starting points): small / passive house
            "hp_5kw": {
                "q_at_m7_w": 5000.0,
                "q_at_p7_w": 6500.0,
                "eta": 0.45,
                "flow_at_m12": 35.0,
                "flow_at_p15": 24.0,
                "dhw_l": 200.0,
                "dhw_kwh_day": 4.0,
            },
            # new build / KfW 150-200 m² (20-40 W/m²), floor heating
            "hp_7kw": {
                "q_at_m7_w": 7000.0,
                "q_at_p7_w": 9000.0,
                "eta": 0.45,
                "flow_at_m12": 35.0,
                "flow_at_p15": 24.0,
                "dhw_l": 300.0,
                "dhw_kwh_day": 6.0,
            },
            # renovated stock 150-180 m² (50-60 W/m²), floor heating or large radiators
            "hp_10kw": {
                "q_at_m7_w": 10000.0,
                "q_at_p7_w": 12500.0,
                "eta": 0.44,
                "flow_at_m12": 45.0,
                "flow_at_p15": 30.0,
                "dhw_l": 300.0,
                "dhw_kwh_day": 6.0,
            },
            # partly renovated 200-250 m² (55-70 W/m²), radiators, buffer
            "hp_14kw": {
                "q_at_m7_w": 14000.0,
                "q_at_p7_w": 17500.0,
                "eta": 0.42,
                "flow_at_m12": 55.0,
                "flow_at_p15": 35.0,
                "dhw_l": 400.0,
                "dhw_kwh_day": 8.0,
                "buffer_l": 300.0,
            },
            # brine: source temperature nearly constant -> flat datasheet curves, no defrost
            "brine_8kw": {
                "q_at_m7_w": 8000.0,
                "q_at_p7_w": 8300.0,
                "cop_mode": "curve",
                "cop_w35": "-20:4.6; 20:4.8",
                "cop_w55": "-20:3.0; 20:3.2",
                "defrost_pct": 0.0,
            },
        },
        # merged into sg_ready.boost_room_k (2026-12); an older plan's value still applies
        legacy={"room_ofs_k": Field("sg", None, "K", 0, 5)},
    )
)

EV_CHARGER = register_schema(
    Schema(
        "ev_charger",
        ("current", "phases", "timing", "car", "plan", "safety"),
        {
            "amps_min": Field("current", 6.0, "A", 6, 32),
            "amps_max": Field("current", 16.0, "A", 6, 63),
            "amps_step": Field("current", 1.0, "A", 0.1, 10),
            "amps_hold_s": Field("current", 30.0, "s", 0, 3600),
            "volt": Field("current", 230.0, "V", 100, 260),
            "phases": Field("phases", "auto", options=("1", "3", "auto")),
            "phase_up_s": Field("phases", 300.0, "s", 0, 3600),
            "phase_down_s": Field("phases", 180.0, "s", 0, 3600),
            "phase_hold_min": Field("phases", 15.0, "min", 0, 240),
            "phase_pause_s": Field("phases", 30.0, "s", 0, 600),
            "on_delay_s": Field("timing", 120.0, "s", 0, 3600),
            "off_delay_s": Field("timing", 300.0, "s", 0, 3600),
            "min_on_min": Field("timing", 10.0, "min", 0, 240),
            "min_off_min": Field("timing", 5.0, "min", 0, 240),
            "hyst_w": Field("timing", 200.0, "W", 0, 5000),
            "measured": Field("car", True),
            "capacity_kwh": Field("car", 60.0, "kWh", 1, 250),
            "efficiency": Field("car", 0.9, "", 0.5, 1),
            # planner (EV_PLAN)
            "target_kind": Field("plan", "soc", options=("soc", "kwh")),
            "p_plan_w": Field("plan", None, "W", 0, 50000),
            "slot_min": Field("plan", 15.0, "min", 5, 60),
            "start_ct": Field("plan", 3.0, "ct", 0, 100),
            "reserve_min": Field("plan", 30.0, "min", 0, 240),
            "pv_first": Field("plan", True),
            #: an invalid wired LIMIT counts as active, an invalid EN as off (safe) or not (ignore)
            "invalid_inputs": Field("safety", "safe", options=("safe", "ignore")),
        },
        {
            "wallbox_11kw": {"amps_max": 16.0, "phases": "auto"},
            "wallbox_22kw": {"amps_max": 32.0, "phases": "auto"},
            "wallbox_3_phases": {"amps_max": 16.0, "phases": "3"},
            "wallbox_1_phase": {"amps_max": 16.0, "phases": "1"},
        },
    )
)

BATTERY = register_schema(
    Schema(
        "battery",
        ("battery", "strategy", "grid", "mispel", "safety"),
        {
            "capacity_kwh": Field("battery", 10.0, "kWh", 0.5, 1000),
            "soc_min": Field("battery", 10.0, "%", 0, 100),
            "soc_max": Field("battery", 100.0, "%", 0, 100),
            "soc_reserve": Field("battery", 0.0, "%", 0, 100),
            "p_charge_w": Field("battery", 3000.0, "W", 100, 100000),
            "p_discharge_w": Field("battery", 3000.0, "W", 100, 100000),
            "efficiency": Field("battery", 0.9, "", 0.5, 1),
            "standby_w": Field("battery", 10.0, "W", 0, 500),
            "spread_min": Field("strategy", 5.0, "ct/kWh", 0, 100),
            "horizon_h": Field("strategy", 36.0, "h", 1, 72),
            "slot_min": Field("strategy", 60.0, "min", 15, 240),
            "neg_charge": Field("strategy", True),
            "mode_hold_min": Field("strategy", 15.0, "min", 0, 240),
            "cycle_ct": Field("strategy", 4.0, "ct/kWh", 0, 100),
            "switch_ct": Field("strategy", 1.0, "ct", 0, 100),
            "grid_charge": Field("grid", True),
            "allow_export": Field("grid", False),
            "ev_from_battery": Field("grid", False),
            "export_max_w": Field("grid", None, "W", 0, 100000),
            "mispel": Field("mispel", "exclusive", options=("exclusive", "delimitation", "flat")),
            "pv_kwp": Field("mispel", None, "kWp", 0, 1000),
            #: an invalid wired LIMIT counts as active, an invalid EN as off (safe) or not (ignore)
            "invalid_inputs": Field("safety", "safe", options=("safe", "ignore")),
        },
        {
            "small_5kwh": {"capacity_kwh": 5.0, "p_charge_w": 2500.0, "p_discharge_w": 2500.0},
            "medium_10kwh": {
                "capacity_kwh": 10.0,
                "p_charge_w": 5000.0,
                "p_discharge_w": 5000.0,
            },
            "large_15kwh": {
                "capacity_kwh": 15.0,
                "p_charge_w": 7000.0,
                "p_discharge_w": 7000.0,
            },
        },
    )
)

#: supported SG Ready state sets (``sg_ready.sg_states``)
SG_STATES = ("1-2-3-4", "1-2-3", "2-3-4", "2-3")
#: THERMAL_PLAN plans no state 4 when the heating curve is a floor heating one (``flow_at_m12``
#: up to FLOOR_CURVE_MAX_C) and state 4 drives the flow above FLOOR_FORCE_MAX_C
FLOOR_FORCE_MAX_C = 45.0
FLOOR_CURVE_MAX_C = 35.0
NONE = "-"

#: heat-pump brand presets of ``sg_ready`` (research 2026-12; interfaces and device settings
#: checked against the evcc heat-pump templates, MIT, github.com/evcc-io/evcc, folder
#: templates/definition/charger/; BWP SG Ready 2.0 rules): contact
#: mapping, supported states, shared utility terminal and installer information. Hold times stay
#: at the BWP defaults (10 min, single lock 2 h, 6 h a day); ``unverified`` lists the values not
#: read in a manufacturer document. The wiring (which terminal SG1 / SG2 go to) is in the
#: preset texts (blocks/texts/en_devices.py).
SG_BRANDS: dict[str, dict[str, Any]] = {
    # BWP standard: 1:0 lock, 0:1 boost, 1:1 force, own utility terminal
    "generic_bwp": {"sg_states": "1-2-3-4", "contacts": "bwp", "lock_is_evu": False},
    # One Base / HPMU: terminals 143.4 / 143.5; the utility lock is part of the SG mode (no
    # separate EVU signal); state 4 heats to the maximum flow (VDD 1192.1, default 74 °C)
    "viessmann_vitocal": {
        "sg_states": "1-2-3-4",
        "contacts": "bwp",
        "lock_is_evu": True,
        "force_flow_max_c": 74.0,
        "accessory": NONE,
        "needs_device_setting": "VDD 2560; VDD 2543.0-2543.3; VDD 2545; VDD 1192.1",
        "p14a_iface": "EEBUS + 2 × DI (FNN)",
        "local_api": "open3e (CAN) / cloud API (evcc viessmann)",
        "unverified": "contacts",
    },
    # sensoCOMFORT VRC 720: SG1 -> EVU X106/S21 (lock), SG2 -> ME / X41 FB-OT (PV);
    # no state 4 with this wiring. State 3 triggers one DHW charge to the NORMAL setpoint (only
    # with an active DHW time program), no +K raise (HTW Berlin WIDERA 2023, Tab. A-6) ->
    # boost_dhw_k 0; the 0-20 K offset exists only for the heating buffer tank
    "vaillant_arotherm_plus": {
        "sg_states": "1-2-3",
        "contacts": "bwp",
        "lock_is_evu": True,
        "boost_room_k": 1.5,
        "boost_dhw_k": 0.0,
        "accessory": "VR 921 (§14a)",
        "needs_device_setting": "VRC 720: EVU, ME (PV)",
        "p14a_iface": "EEBUS (VR 921)",
        "local_api": "ebusd (eBUS) / EEBUS (evcc eebus-ohpcf-wolfvaillant)",
        "unverified": "boost_room_k",
    },
    # evcc emsesp.yaml: EMS-ESP inputs default SG1 = hpin1opt (Extern 1), SG4 = hpin4opt (Extern 4);
    # evcc eebus-ohpcf-bosch.yaml: Compress 3800i-8800i / Logatherm WLW via EEBUS, needs the
    # gateway MX400 (Buderus) / K40 RF (Bosch). Source: evcc (MIT), github.com/evcc-io/evcc
    # Compress 5800i/6800i AW: SG1 -> I13 (Extern 1, SG1/EVU), SG2 -> I16 (Extern 4, SG2/PV);
    # 7800i LW and brine: I1 / I4. AWEi/AWEiD have no state 4: set sg_states 1-2-3
    "bosch_buderus": {
        "sg_states": "1-2-3-4",
        "contacts": "bwp",
        "lock_is_evu": True,
        "accessory": NONE,
        "needs_device_setting": "Extern 1 (EVU / EVU-Dimmen), Extern 4 (SG)",
        "p14a_iface": "Extern 1 (4.2 kW) / EEBUS",
        "local_api": "EMS-ESP (evcc emsesp) / EEBUS (evcc eebus-ohpcf-bosch, MX400 / K40 RF)",
    },
    # evcc nibe-s-series.yaml: Modbus route needs firmware 4.13.12+, menu 7.5.9 Modbus on, menu
    # 4.2.3 "SG Ready via API" on, and AUX "SG Ready A / B" NOT assigned (hardware and API
    # route exclude each other). Source: evcc (MIT), github.com/evcc-io/evcc
    # SG1 -> AUX "SG Ready A", SG2 -> AUX "SG Ready B" (A = lock, B = low price, both =
    # overcapacity); the §14a limit has its own AUX input
    "nibe_s_f": {
        "sg_states": "1-2-3-4",
        "contacts": "bwp",
        "lock_is_evu": False,
        "accessory": NONE,
        "needs_device_setting": (
            "AUX: SG Ready A / B (7.4 / 4.1.5); Modbus route instead: 7.5.9 Modbus on, "
            "4.2.3 SG Ready via API, A / B unassigned (firmware 4.13.12+)"
        ),
        "p14a_iface": "AUX / EEBUS",
        "local_api": "Modbus TCP (evcc nibe-s-series; nibe_heatpump)",
    },
    # FTC5/6/7: SG1 -> IN11 (TBI.3 7-8, switch-on recommendation), SG2 -> IN12 (TBI.3 9-10,
    # switch-off command = lock); state 3 is inactive ex works (Mode 7 / 8)
    "mitsubishi_ecodan": {
        "sg_states": "1-2-3-4",
        "contacts": "swapped",
        "lock_is_evu": False,
        "boost_room_k": 2.0,
        "accessory": NONE,
        "needs_device_setting": "Function settings: SG Ready; Mode 7 (DHW +3/+5); Mode 8 (+2/+3)",
        "p14a_iface": "",
        "local_api": "CN105 (ESPHome)",
        "unverified": "p14a_iface",
    },
    # evcc stiebel.tpl / stiebel-wpm.yaml: ISG Modbus registers 4001 / 4002 = the two SG inputs
    # (4001 only = boost, 4002 only = lock), 5000 = state (4 = immediate control exists); SG Ready
    # is ignored in comfort mode. Source: evcc (MIT), github.com/evcc-io/evcc
    # ISG plus SG inputs: SG1 -> input 1 (boost), SG2 -> input 2 (lock); states 3 / 4 are
    # absolute setpoints (manufacturer: room at most +2 K), only in programme / automatic mode
    "stiebel_isg_plus": {
        "sg_states": "1-2-3-4",
        "contacts": "swapped",
        "lock_is_evu": False,
        "boost_room_k": 2.0,
        "accessory": "ISG plus",
        "needs_device_setting": "SERVICEWELT: SG 3 / SG 4; DHW or automatic / programme mode only",
        "p14a_iface": "Modbus (ISG)",
        "local_api": "Modbus TCP (evcc stiebel-wpm / stiebel-lwa; stiebel_eltron)",
        "unverified": "lock_is_evu",
    },
    # optional PCB CZ-NS4P: SG1 -> Vcc-bit1, SG2 -> Vcc-bit2 (bit2 alone = heat pump and heater
    # off); states 3 / 4 = Capacity 1 / 2 (% of the heating and DHW setpoints)
    "panasonic_aquarea": {
        "sg_states": "1-2-3-4",
        "contacts": "swapped",
        "lock_is_evu": False,
        "accessory": "CZ-NS4P",
        "needs_device_setting": "SG Ready; Capacity 1 / 2 (%)",
        "p14a_iface": "0-10 V (CZ-NS4P)",
        "local_api": "HeishaMon (CN-CNT)",
        "unverified": "lock_is_evu",
    },
    # two smart-grid contacts on the indoor unit; 230 V contacts need the relay kit EKRELSG
    "daikin_altherma3": {
        "sg_states": "1-2-3-4",
        "contacts": "bwp",
        "lock_is_evu": False,
        "accessory": "EKRELSG (230 V)",
        "needs_device_setting": "[9.8.4] = 3; [9.8.5]-[9.8.8]",
        "p14a_iface": "[9.8.8] kW / EKRHH (Modbus)",
        "local_api": "ESPAltherma (X10A) / EKRHH (Modbus)",
        "unverified": "contacts, lock_is_evu",
    },
    # MIM-E03: SG1 closed = forced thermo off (lock), SG2 = boost
    "samsung_ehs": {
        "sg_states": "1-2-3-4",
        "contacts": "bwp",
        "lock_is_evu": False,
        "accessory": NONE,
        "needs_device_setting": "FSV 5091-5094",
        "p14a_iface": "FSV 5041-5043",
        "local_api": "ESPHome samsung_ac (F1/F2) / MIM-B19N (Modbus)",
        "unverified": "sg_states, lock_is_evu, needs_device_setting, local_api",
    },
    # evcc lg-therma.yaml: holding register 9 = energy state (1 forced off, 2 normal, 3 on
    # recommendation, 4 on command), Modbus address 33 (0x21); Installer > Connectivity > Energy
    # state > ESS use type = Modbus. Source: evcc (MIT), github.com/evcc-io/evcc
    # digital inputs ESS / smart grid, or Modbus RTU onboard (signal type selectable)
    "lg_therma_v": {
        "sg_states": "1-2-3-4",
        "contacts": "bwp",
        "lock_is_evu": False,
        "accessory": NONE,
        "needs_device_setting": "SG: DI / Modbus (ESS use type = Modbus; Modbus address 33)",
        "p14a_iface": "Modbus",
        "local_api": "Modbus RTU (evcc lg-therma, ID 33, reg. 9)",
        "unverified": "contacts, lock_is_evu",
    },
    # The presets below are new (evcc templates). evcc only confirms the interface (registers,
    # device settings), not the SG contact wiring: everything else is ``unverified``.
    # IDM Navigator: evcc idm.yaml writes PV surplus to Modbus reg. 74 (float32), power reg. 4122
    "idm": {
        "sg_states": "2-3",
        "contacts": "bwp",
        "lock_is_evu": True,
        "accessory": NONE,
        "needs_device_setting": "Modbus TCP on the Navigator; PV surplus (reg. 74)",
        "p14a_iface": "",
        "local_api": "Modbus TCP (evcc idm; Xerolux/idm-heatpump-hass)",
        "unverified": "sg_states, contacts, lock_is_evu, p14a_iface",
    },
    # Lambda EU-L: evcc lambda-zewotherm.yaml: PV surplus reg. 102 (watchdog), power reg. 103 /
    # 1012 (firmware >= 1.1.3: word swap)
    "lambda_eu_l": {
        "sg_states": "2-3",
        "contacts": "bwp",
        "lock_is_evu": True,
        "accessory": NONE,
        "needs_device_setting": (
            "E-Meter communication type Modbus client; measuring point Energy-Input"
        ),
        "p14a_iface": "",
        "local_api": "Modbus TCP (evcc lambda-zewotherm; grexha/lambda_heat_pumps)",
        "unverified": "sg_states, contacts, lock_is_evu, p14a_iface",
    },
    # Luxtronik 2.1 (Alpha Innotec, Novelan, Roth, Elco, Wolf BWL/BWS, Buderus HMC 20, CTA): evcc
    # luxtronik.yaml maps SG Ready to Modbus: state 1 = LPC hard limit (reg. 10040 = 2), state 3 =
    # heating / DHW offset (reg. 10000 / 10005 = 2); software 3.90.3+
    "luxtronik": {
        "sg_states": "1-2-3",
        "contacts": "bwp",
        "lock_is_evu": False,
        "accessory": NONE,
        "needs_device_setting": (
            "SERVICE > Systemsteuerung > Konnektivität > Smart-Home-Interface (software 3.90.3+)"
        ),
        "p14a_iface": "Modbus LPC (reg. 10040)",
        "local_api": "Modbus TCP (evcc luxtronik; BenPru/luxtronik)",
        "unverified": "contacts, lock_is_evu, p14a_iface",
    },
    # Kermi x-center pro / Bösch x-change: evcc kermi.yaml: PV surplus reg. 301 (unit id 40,
    # watchdog 60 s), power reg. 108
    "kermi_xcenter": {
        "sg_states": "2-3",
        "contacts": "bwp",
        "lock_is_evu": True,
        "accessory": NONE,
        "needs_device_setting": "Modbus TCP on the x-center; PV surplus (reg. 301)",
        "p14a_iface": "",
        "local_api": "Modbus TCP (evcc kermi)",
        "unverified": "sg_states, contacts, lock_is_evu, needs_device_setting, p14a_iface",
    },
    # Ochsner BWWP Genius 333 (OTE): evcc ochsner-bwwp.yaml: PV surplus reg. 2201, rewritten
    # every 5 s (the heat pump expects a Modbus message every 5 s)
    "ochsner_ote": {
        "sg_states": "2-3",
        "contacts": "bwp",
        "lock_is_evu": True,
        "accessory": NONE,
        "needs_device_setting": "Modbus TCP; PV surplus (reg. 2201) written every 5 s",
        "p14a_iface": "",
        "local_api": "Modbus TCP (evcc ochsner-bwwp)",
        "unverified": "sg_states, contacts, lock_is_evu, p14a_iface",
    },
    # Wolf CHA / FHA monoblock with EEBUS: evcc eebus-ohpcf-wolfvaillant.yaml (OHPCF)
    "wolf_eebus": {
        "sg_states": "2-3",
        "contacts": "bwp",
        "lock_is_evu": True,
        "accessory": NONE,
        "needs_device_setting": "EEBUS pairing (CHA / FHA monoblock with EEBUS)",
        "p14a_iface": "EEBUS",
        "local_api": "EEBUS OHPCF (evcc eebus-ohpcf-wolfvaillant)",
        "unverified": "sg_states, contacts, lock_is_evu, p14a_iface",
    },
}

SG_READY = register_schema(
    Schema(
        "sg_ready",
        ("timing", "lock", "safety", "contacts", "room", "device"),
        {
            "hold_min": Field("timing", 10.0, "min", 0, 240),
            "boost_hold_min": Field("timing", 20.0, "min", 0, 240),
            #: longest boost + force in a row / longest force in a row (0 = no limit)
            "boost_max_min": Field("timing", 240.0, "min", 0, 1440),
            "force_max_min": Field("timing", 60.0, "min", 0, 1440),
            "lock_max_min": Field("lock", 120.0, "min", 0, 1440),
            "lock_pause_min": Field("lock", 120.0, "min", 0, 1440),
            "lock_day_max_min": Field("lock", 360.0, "min", 0, 1440),
            "room_min_c": Field("safety", 19.0, "°C", 5, 30),
            "dhw_min_c": Field("safety", 40.0, "°C", 10, 70),
            #: boost / force end and are refused while the room / tank is this warm (0 = off);
            #: not checked in the cooling season (COOL)
            "room_max_c": Field("safety", 26.0, "°C", 0, 40),
            "dhw_max_c": Field("safety", 65.0, "°C", 0, 90),
            "max_age_min": Field("safety", 180.0, "min", 0, 1440),
            "min_run_min": Field("safety", 10.0, "min", 0, 120),
            "min_off_min": Field("safety", 10.0, "min", 0, 120),
            "floor_heating": Field("safety", False),
            #: an invalid wired LIMIT / EXT_LOCK counts as active, an invalid EN as off (safe) or
            #: as before (ignore: not limited / not locked / enabled)
            "invalid_inputs": Field("safety", "safe", options=("safe", "ignore")),
            #: flow temperature the heat pump drives to in state 4; with a floor heating curve
            #: THERMAL_PLAN never plans state 4 above FLOOR_FORCE_MAX_C
            "force_flow_max_c": Field("safety", None, "°C", 20, 90),
            "contacts": Field("contacts", "bwp", options=("bwp", "swapped")),
            #: older plans: same as contacts = swapped
            "swap": Field("contacts", False),
            "use_force": Field("contacts", False),
            #: states the heat pump supports; SG_READY never sets another one
            "sg_states": Field("contacts", "1-2-3-4", options=SG_STATES),
            #: state 1 shares the utility (EVU) terminal: the lock is only ever OR-ed with the
            #: utility signal (EXT_LOCK), never released; 1 always counts as supported
            "lock_is_evu": Field("contacts", False),
            "boost_room_k": Field("room", 1.0, "K", 0, 5),
            #: DHW setpoint raise in boost for THERMAL_PLAN; None = the heat_pump setting
            "boost_dhw_k": Field("room", None, "K", 0, 30),
            "boost_cool": Field("room", False),
            # information for the installer (shown in the dialog, not used by the engine)
            "accessory": Field("device", ""),
            "needs_device_setting": Field("device", ""),
            "p14a_iface": Field("device", ""),
            "local_api": Field("device", ""),
            #: preset values not read in a manufacturer document
            "unverified": Field("device", ""),
        },
        SG_BRANDS,
    )
)

STAGES = register_schema(
    Schema(
        "stages",
        ("stages", "demand", "timing", "temperature", "safety"),
        {
            "stages": Field("stages", 3.0, "", 1, 4),
            "switching": Field(
                "stages", "cumulative", options=("cumulative", "selector", "binary")
            ),
            "p1": Field("stages", 2000.0, "W", 0, 100000),
            "p2": Field("stages", 2000.0, "W", 0, 100000),
            "p3": Field("stages", 2000.0, "W", 0, 100000),
            "p4": Field("stages", 2000.0, "W", 0, 100000),
            "mode": Field("stages", "steps", options=("steps", "analog")),
            "pct_min": Field("stages", 5.0, "%", 0, 100),
            "pct_step": Field("stages", 1.0, "%", 0.1, 50),
            "demand_unit": Field("demand", "pct", options=("pct", "stage")),
            "hyst_pct": Field("demand", 5.0, "%", 0, 50),
            "up_delay_s": Field("timing", 30.0, "s", 0, 3600),
            "down_delay_s": Field("timing", 30.0, "s", 0, 3600),
            "hold_s": Field("timing", 60.0, "s", 0, 3600),
            "hyst_w": Field("timing", 100.0, "W", 0, 10000),
            "min_on_s": Field("timing", 0.0, "s", 0, 86400),
            "min_off_s": Field("timing", 0.0, "s", 0, 86400),
            "max_starts_h": Field("timing", 0.0, "", 0, 60),
            "t_hyst": Field("temperature", 5.0, "K", 0, 50),
            #: an invalid wired LIMIT counts as active, an invalid EN as off (safe) or not (ignore)
            "invalid_inputs": Field("safety", "safe", options=("safe", "ignore")),
        },
        {
            "heating_rod_3x1kw": {
                "stages": 3,
                "switching": "cumulative",
                "p1": 1000,
                "p2": 1000,
                "p3": 1000,
            },
            "heating_rod_binary": {
                "stages": 3,
                "switching": "binary",
                "p1": 500,
                "p2": 1000,
                "p3": 2000,
            },
            "pump_3stage": {
                "stages": 3,
                "switching": "selector",
                "p1": 30,
                "p2": 50,
                "p3": 80,
                "demand_unit": "stage",
                "up_delay_s": 0,
                "down_delay_s": 0,
                "hold_s": 10,
                "min_on_s": 120,
                "min_off_s": 120,
                "max_starts_h": 6,
            },
            "fan_3stage": {
                "stages": 3,
                "switching": "selector",
                "p1": 20,
                "p2": 40,
                "p3": 80,
                "up_delay_s": 10,
                "down_delay_s": 60,
                "hold_s": 30,
                "min_on_s": 60,
                "min_off_s": 30,
            },
            "analog": {"mode": "analog", "hold_s": 5.0},
        },
    )
)

#: heat-pump planner THERMAL_PLAN; the comfort/sg/solver fields are ``thermal_plan.Settings``
THERMAL_PLAN = register_schema(
    Schema(
        "thermal_plan",
        ("comfort", "sg", "grid", "season", "solver"),
        {
            "comfort_low_k": Field("comfort", 0.5, "K", 0, 5),
            "comfort_high_k": Field("comfort", 1.5, "K", 0, 5),
            "penalty_ct_kh": Field("comfort", 200.0, "ct/(K·h)", 0, 10000),
            "penalty_dhw_ct_kh": Field("comfort", 50.0, "ct/(K·h)", 0, 10000),
            "use_lock": Field("sg", False),
            "use_force": Field("sg", False),
            "force_below_ct": Field("sg", 0.0, "ct/kWh", -100, 100),
            "switch_ct": Field("sg", 2.0, "ct", 0, 100),
            "min_saving_ct": Field("sg", 5.0, "ct", 0, 1000),
            "limit_h": Field("grid", 2.0, "h", 0.25, 24),
            "season": Field("season", "auto", options=("auto", "heating", "off", "cooling")),
            "heat_limit_c": Field("season", 15.0, "°C", 0, 25),
            "cool_limit_c": Field("season", None, "°C", 15, 40),
            "season_hyst_k": Field("season", 1.0, "K", 0, 5),
            "season_h": Field("season", 24.0, "h", 1, 36),
            "replan_min": Field("solver", 60.0, "min", 15, 360),
            "replan_dev_k": Field("solver", 0.5, "K", 0.1, 5),
            "cell_room_k": Field("solver", 0.1, "K", 0.02, 1),
            "cell_dhw_k": Field("solver", 1.0, "K", 0.2, 5),
            "plan_max_age_min": Field("solver", 120.0, "min", 15, 1440),
        },
    )
)


#: grid connection and regulation of the site: §14a minimum power for the controllable devices
#: and the feed-in rules of the PV installation (``engine.grid_rules``); nothing set = no rules
GRID = register_schema(
    Schema(
        "grid",
        ("p14a", "feedin"),
        {
            "p14a_ems": Field("p14a", True),
            "p14a_hp_w": Field("p14a", None, "W", 0, 100000),
            "p14a_ac_w": Field("p14a", None, "W", 0, 100000),
            "p14a_wallboxes": Field("p14a", 0.0, "", 0, 20),
            "p14a_batteries": Field("p14a", 0.0, "", 0, 20),
            "p14a_other": Field("p14a", 0.0, "", 0, 20),
            "pv_kwp": Field("feedin", None, "kWp", 0, 10000),
            "commissioned": Field("feedin", ""),
            "imsys": Field("feedin", False),
            "imsys_year": Field("feedin", None, "", 2000, 2100),
            "control_tested": Field("feedin", False),
            "feed_in_tariff": Field("feedin", True),
            "plug_in": Field("feedin", False),
            "zero_negative": Field("feedin", "auto", options=("auto", "always", "never")),
        },
    )
)
