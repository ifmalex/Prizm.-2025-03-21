import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-for-developers',
  templateUrl: './for-developers.component.html',
  styleUrls: ['./for-developers.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class ForDevelopersComponent {
  public readonly angular22Checks = `npm ci --strict-peer-deps --no-audit --no-fund
npx playwright install chromium firefox webkit
npm run ci:verify
npm run ci:browser
npm run ci:consumer`;

  public readonly joinSvgFonts = `"assets": [
      {
        "glob": "**/*",
        "input": "node_modules/@prizm-ui/icons/src/styles/icons-base",
        "output": "assets/prizm/icons/base"
      },
      {
        "glob": "**/*",
        "input": "node_modules/@prizm-ui/icons/src/styles/icons-full",
        "output": "assets/prizm/icons/full"
      }
  ],
  "styles": [
    "node_modules/@prizm-ui/icons/src/styles/styles.less",
    "node_modules/@prizm-ui/icons/src/styles/icons-base/prizm-base-icons.css",
    "node_modules/@prizm-ui/icons/src/styles/icons-base/prizm-base-icons-location.css",
    "node_modules/@prizm-ui/icons/src/styles/icons-full/prizm-full-icons.css",
    "node_modules/@prizm-ui/icons/src/styles/icons-full/prizm-full-icons-location.css"
   ],
   `;
  public readonly joinSvgFontsForImport = `// Добавьте в styles.less; CSS и шрифты публикуются вместе.
@import "@prizm-ui/icons/src/styles/icons-base/prizm-base-icons.css";
@import "@prizm-ui/icons/src/styles/icons-base/prizm-base-icons-location.css";
@import "@prizm-ui/icons/src/styles/icons-full/prizm-full-icons.css";
@import "@prizm-ui/icons/src/styles/icons-full/prizm-full-icons-location.css";
`;
  public readonly updateAngularStylesFileCode = `// (Required) Add for use our theme
 @import "@prizm-ui/theme/src/styles/styles.less";
 // (Optional) Add only for use our components library
 @import "@prizm-ui/components/src/styles/styles.less";
   `;
  public readonly updateAngularStylesCode = `"assets": [
      {
        "glob": "**/*",
        "input": "node_modules/@prizm-ui/theme/src/styles/fonts",
        "output": "assets/prizm-ui/fonts"
      }
    ],
   "styles": [
     // (Required) Add for use our theme
     "node_modules/@prizm-ui/theme/src/styles/styles.less",
     // (Optional) Add for use our components
     "node_modules/@prizm-ui/components/src/styles/styles.less",
   ],
   `;
}
