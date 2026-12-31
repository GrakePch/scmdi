import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:scmdi/scmdi.dart';

void main() {
  test('keeps existing code points and shares glyphs for aliases', () {
    expect(Scmdi.ship.codePoint, 0xe014);
    expect(Scmdi.coupling.codePoint, 0xe003);
    expect(Scmdi.couplingOff, isNot(Scmdi.coupling));
    expect(Scmdi.couple, same(Scmdi.coupling));
    expect(Scmdi.decouple, same(Scmdi.couplingOff));
    expect(Scmdi.weapons.codePoint, 0xe01b);
    expect(Scmdi.damagePhysical, same(Scmdi.weapons));
    expect(Scmdi.damageDeflectionPhysical, same(Scmdi.weaponsOff));
    expect(Scmdi.shieldQuadrant, same(Scmdi.shields));
    expect(Scmdi.shieldQuadrantOff, same(Scmdi.shieldsOff));
    expect(Scmdi.landingGearUp, isNot(Scmdi.landingGearDown));
  });

  testWidgets('Icon resolves the font from the scmdi package', (tester) async {
    await tester.pumpWidget(const Directionality(
      textDirection: TextDirection.ltr,
      child: Icon(Scmdi.ship, size: 44),
    ));
    final text = tester.widget<RichText>(find.byType(RichText)).text;
    expect(text.toPlainText(), String.fromCharCode(Scmdi.ship.codePoint));
    expect(text.style!.fontFamily, 'packages/scmdi/SCMDI');
    expect(text.style!.fontSize, 44);
  });
}
