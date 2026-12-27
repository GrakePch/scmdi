# SCMDI for Flutter

Star Citizen Material Design Icons for flight controls, ship systems, targeting
and weapons. Browse the [icon catalog](https://scmdi.grakepch.com) to find an
icon. The JavaScript name `scmdiQuantumDrive` maps to `Scmdi.quantumDrive`.

## Use an icon

Add `scmdi` to your Flutter app. For a local checkout, point the dependency
at the package directory in your copy of the repository.

```yaml
dependencies:
  scmdi:
    path: ../scmdi/packages/flutter
```

Run `flutter pub get`. The package declares its own font and depends only on
the Flutter SDK. Use the constants wherever a widget accepts `IconData`.

```dart
import 'package:flutter/widgets.dart';
import 'package:scmdi/scmdi.dart';

const ship = Icon(Scmdi.ship, size: 32, semanticLabel: 'Ship');

Widget landingGear(bool down) => Icon(
  down ? Scmdi.landingGearDown : Scmdi.landingGearUp,
  color: const Color(0xff42c9ee),
);
```

See the [example](example/main.dart) for a complete app. The constants work
with Flutter's icon tree shaker. Reference the icons you use directly.

## Artwork and licensing

The font was converted from SCMDI's SVG paths. See [LICENSE](LICENSE) for
Apache-2.0 and upstream artwork notices. The comments in
[scmdi.dart](lib/scmdi.dart) identify each icon's sources and modifications.

SCMDI is an independent community project, unaffiliated with and without
endorsement from Cloud Imperium, Google, or Pictogrammers.
