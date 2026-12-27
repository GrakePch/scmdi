import 'package:flutter/material.dart';
import 'package:scmdi/scmdi.dart';

void main() {
  runApp(const MaterialApp(
    home: Scaffold(
      body: Center(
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
  ));
}
