"""An illustrative local 40Ar column, impact ejecta, and a synthetic lunar orbiter."""
import math

# Single-site thermal residence law examined by Kegerreis et al. (2017).
BINDING_J_PER_MOL = 28000.0
GAS_CONSTANT = 8.314462618
KB_OVER_H = 1.380649e-23 / 6.62607015e-34
# All remaining population parameters are illustrative scenario inputs.
INITIAL_SURFACE = 1e14      # adsorbed atoms per square metre at t=0
OUTGAS_FLUX = 5e7           # atoms entering the gas per square metre per second
RETURN_RATE = 1 / 300       # effective gas-to-surface transfer, per second
LOSS_RATE = 1 / 21600       # effective local gas removal, per second
IMPACT_FLUX = 1e-8          # incoming impacts per square metre per second
GRAIN_YIELD = 1e6           # grains in a representative size class per impact
VERTICAL_SPEED = 100.0      # m/s for the representative ejecta grain
PULSE_START, PULSE_END = 1200, 1800   # seconds after scenario start
ORBIT_ALTITUDE_M = 100000.0


def soil_temperature(seconds, warming):
    """Prescribed 95–165 K warming experiment over 90 min, or a 95 K control."""
    phase = min(1.0, seconds / 5400.0) if warming else 0.0
    return 95.0 + 70.0 * phase**2 * (3.0 - 2.0 * phase)


def gas_budget(seconds, warming, flux, step_s=5):
    """Backward Euler couples a stiff desorption term to adsorption and loss."""
    if not math.isfinite(step_s) or step_s <= 0:
        raise ValueError("the integration step must be positive and finite")
    soil, gas, lost = INITIAL_SURFACE, 0.0, 0.0
    elapsed = 0.0
    while elapsed < seconds:
        dt = min(step_s, seconds - elapsed)
        temperature = soil_temperature(elapsed + dt, warming)
        desorption = KB_OVER_H * temperature * math.exp(
            -BINDING_J_PER_MOL / (GAS_CONSTANT * temperature))
        d, a, l = dt * desorption, dt * RETURN_RATE, dt * LOSS_RATE
        denominator = 1.0 + a + l + d * (1.0 + l)
        available_gas = gas + dt * flux
        soil, gas = ((soil * (1.0 + a + l) + a * available_gas) / denominator,
                     (d * soil + (1.0 + d) * available_gas) / denominator)
        lost += l * gas
        elapsed += dt
    return {"soil_temperature_K": soil_temperature(seconds, warming),
            "fresh_supply_flux_atoms_m2_s": flux, "fresh_supply_atoms_m2": flux * seconds,
            "initial_adsorbed_atoms_m2": INITIAL_SURFACE, "adsorbed_atoms_m2": soil,
            "gas_column_atoms_m2": gas, "removed_atoms_m2": lost}


def ejecta(seconds, gravity, shower_factor):
    """Continuous injection of equal-speed grains with a finite ballistic lifetime."""
    flight = 2 * VERTICAL_SPEED / gravity

    def impacts(start, end):
        enhanced_s = max(0.0, min(end, PULSE_END) - max(start, PULSE_START))
        return IMPACT_FLUX * ((end - start) + (shower_factor - 1) * enhanced_s)

    incoming = impacts(0, seconds)
    emitted = incoming * GRAIN_YIELD
    aloft = impacts(max(0.0, seconds - flight), seconds) * GRAIN_YIELD
    current_factor = shower_factor if PULSE_START <= seconds < PULSE_END else 1.0
    return {"incoming_impact_flux_m2_s": IMPACT_FLUX * current_factor,
            "impacts_per_m2_since_start": incoming, "emitted_grains_m2": emitted,
            "airborne_grains_m2": aloft, "reimpacted_grains_m2": emitted - aloft,
            "representative_flight_s": flight, "representative_apex_m": VERTICAL_SPEED**2 / (2 * gravity)}


def orbital_fragment(seconds, gm, radius):
    """One fictional object in a circular two-body orbit in an arbitrary inertial plane."""
    r = radius + ORBIT_ALTITUDE_M
    angular_rate = math.sqrt(gm / r**3)
    angle = (angular_rate * seconds) % math.tau
    return {"kind": "synthetic circular orbit", "altitude_above_sphere_m": ORBIT_ALTITUDE_M,
            "period_s": math.tau / angular_rate, "phase_deg": math.degrees(angle),
            "position_in_orbit_plane_m": [r * math.cos(angle), r * math.sin(angle)]}


def simulate(body, minutes=30.0, *, warming=True, flux=OUTGAS_FLUX, shower_factor=5.0):
    """Evaluate the same 2 h scenario at any instant, independently of prior calls."""
    if not math.isfinite(minutes) or not 0 <= minutes <= 120:
        raise ValueError("elapsed minutes must be in [0, 120]")
    if not math.isfinite(flux) or not 0 <= flux <= 1e20:
        raise ValueError("fresh argon flux must be in [0, 1e20] atoms/m²/s for this scenario")
    if not math.isfinite(shower_factor) or not 1 <= shower_factor <= 1e6:
        raise ValueError("impact pulse multiplier must be in [1, 1e6] for this scenario")
    t = minutes * 60
    return {"model": "illustrative local column and debris scenario", "elapsed_s": t,
            "argon40": gas_budget(t, warming, flux),
            "natural_ejecta": ejecta(t, body["surface_gravity"]["value"], shower_factor),
            "human_made_fragment": orbital_fragment(t, body["gm"]["value"], body["mean_radius"]["value"])}
