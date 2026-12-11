"""Rebuild the offline atlas replay from the same public model as the CLI."""
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import lunar_weather
from moon import BODY


def replay():
    result = {"warm": [], "cold": [], "airborne": [], "phase": []}
    for minute in range(121):
        for profile in ("warm", "cold"):
            state = lunar_weather.simulate(BODY, minute, warming=profile == "warm")
            gas = state["argon40"]
            result[profile].append([round(gas["soil_temperature_K"], 3),
                                    float(format(gas["gas_column_atoms_m2"], ".8g"))])
        result["airborne"].append(round(state["natural_ejecta"]["airborne_grains_m2"], 6))
        result["phase"].append(round(state["human_made_fragment"]["phase_deg"], 5))
    return "const moonWeatherDemo = " + json.dumps(result, separators=(",", ":")) + ";\n"


if __name__ == "__main__":
    (ROOT / "data/environment/weather-demo.js").write_text(replay(), encoding="utf-8")
