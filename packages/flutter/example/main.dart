import 'package:flutter/widgets.dart';
import 'package:scmdi/scmdi.dart';

void main() {
  runApp(const Directionality(
    textDirection: TextDirection.ltr,
    child: ColoredBox(
      color: Color(0xFFFFFFFF),
      child: IconTheme(
        data: IconThemeData(color: Color(0xFF212121)),
        child: Center(
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Scmdi.ship, semanticLabel: 'Ship'),
              SizedBox(width: 16),
              Icon(Scmdi.shields, semanticLabel: 'Shields'),
              SizedBox(width: 16),
              Icon(Scmdi.quantumDrive, semanticLabel: 'Quantum drive'),
            ],
          ),
        ),
      ),
    ),
  ));
}
