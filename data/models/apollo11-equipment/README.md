# Apollo 11 equipment models

[`manifest.json`](manifest.json) is the numerical input to
[`explorer/equipment.mjs`](../../../explorer/equipment.mjs). It contains four
models, their dimensions and display poses, source locators, and a
parameter-by-parameter distinction between documented values, published
photogrammetric reconstruction, hardware analogues and illustrative choices.

The renderer constructs original simplified geometry directly from this file.
It does not need a downloaded mesh, external texture or decoder. Scene positions
come from the retained [LROC mapping](../../sites/apollo11/manifest.json), through
the [artifact registry](../../missions/artifacts.json); temporal visibility comes
from that registry's explicit intervals.

The [equipment note](../../../docs/apollo11-equipment.md) describes the source
choices, historical visibility and limitations. The [assumptions
register](../../../docs/assumptions.html#apollo11-equipment) records the display
parameters and verification entry point. Changes to numeric inputs must update
their evidence records and relevant checks together.
