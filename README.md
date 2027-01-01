# Dictionary of Colour

A portable palette catalogue inspired by Sanzo Wada’s *A Dictionary of Color Combinations*.
[The catalogue](data/wada.json) contains 159 colours and 348 combinations.
[Sample data](data/sample.json) contains invented examples for testing.

## Try it

Use Node.js 20.19+ and npm. From the project directory run

```sh
npm ci
npm test
node example.mjs
```

The [example](example.mjs) prints palettes containing Hermosa Pink.
The package builds to ES modules with TypeScript declarations and has no
runtime dependencies.

```js
import { createDictionary } from '@c3ry5/dictionaryofcolour'
import sample from '@c3ry5/dictionaryofcolour/sample.json' with { type: 'json' }

const book = createDictionary(sample)
book.getColour('ink')                         // { id: 'ink', name: 'Ink', hex: '#203049' }
book.getCombination('demo-01')                // ordered palette with full colour records
book.findCombinations({ size: 4, contains: 'ink' }) // [demo-03 palette]
```

Lookups return undefined for unknown IDs. Both filters are optional.
Calling findCombinations() returns every palette in file order.

## Adding a catalogue

1. Add a separate JSON file under data/ following [the schema](data/schema.json).
   Record the edition, source of values and conversion method in source.
   Check redistribution terms before publishing a sourced catalogue.
2. Give each colour a stable ID independent of its display name. Store display
   values as six-digit sRGB hex. Document any approximations from print.
3. Give each combination a stable ID and list two to four distinct colour IDs
   in the order they appear on the page.
4. Run npm test. It checks each dataset against JSON Schema Draft 7, then
   checks unique IDs within each collection and resolves all colour references.

Any language can load the JSON directly. Index colours by ID and resolve each
combination in sequence. Keep version at 1 for compatible data additions.
For external input, validate the schema before calling createDictionary, which
checks the version and relationships only.

## Wada explorer and API

Run `npm start` with Python 3 installed and visit http://127.0.0.1:8080.
Search by colour name, combination number or #RRGGBB. Open a palette to
inspect its values and copy CSS variables, Tailwind v4 theme CSS or JSON tokens.

```js
import data from '@c3ry5/dictionaryofcolour/wada.json' with { type: 'json' }
import { createDictionary, exportPalette } from '@c3ry5/dictionaryofcolour'

const wada = createDictionary(data)
const closest = wada.nearest('#f9c1cf')
const palettes = wada.findCombinations({ contains: closest.id })
console.log(exportPalette(palettes[0], 'css')) // or 'tailwind' or 'tokens'
```

Nearest uses Euclidean OKLab distance, taking the first tie. Pass #RRGGBB
to toRGB (bytes), toHSL (degrees and percentages), toOKLCH (unit lightness,
chroma and degrees), or toCMYK (generic approximation in percentages).
Prefer the optional cmyk array from the catalogue for print reference.

## GitHub Pages

[Open the colour explorer](https://c3ry5.github.io/dictionaryofcolour/).
The [Pages workflow](.github/workflows/pages.yml) tests and builds the site on
pushes to `main`, independently of the GitHub Packages release. It can also
be run manually from Actions on `main`. Select **GitHub Actions** as the
source under **Settings → Pages** before the first deployment.

Run `npm run build:site` to generate `_site/`. This directory is replaced
on every build. Preview it with `python3 -m http.server 8081 --bind 127.0.0.1 --directory _site`.
Keep asset URLs relative so they resolve under `/dictionaryofcolour/`.

## Provenance

Adapted from [Matt DesLauriers’ dataset](https://github.com/mattdesl/dictionary-of-colour-combinations)
under the [MIT licence](data/LICENSE.md). Preserve this notice with copies.
HEX values use upstream profile conversions. Combination IDs are upstream
numbers as strings. Within each palette the order follows the source colour
array and has not been verified against the book. Dull Violet Black omits
the invalid upstream CMYK tuple [95, 106, 38, 50]. The source field includes
the input checksum. Rebuild with `node scripts/import.mjs path/to/colors.json`
and run `npm test` before accepting changes.

## Install from a local npm package

Run `npm pack` in this repository. In another project, run
`npm install /path/to/c3ry5-dictionaryofcolour-0.1.1.tgz` and use the Wada API
example above. The package includes ES modules, TypeScript declarations,
JSON datasets, schema and data licence. The explorer stays in this repository.
For TypeScript with Node ESM use a .mts file or a module package, NodeNext
module resolution and resolveJsonModule.

## GitHub Packages

The package is configured to publish as `@c3ry5/dictionaryofcolour` from
[c3ry5/dictionaryofcolour](https://github.com/c3ry5/dictionaryofcolour).

### Install from GitHub Packages

Add this line to the consuming project's `.npmrc` so only the `@c3ry5`
scope uses GitHub Packages.

```ini
@c3ry5:registry=https://npm.pkg.github.com
```

GitHub requires authentication even for public npm packages. Use your
GitHub username and a personal access token (classic) with `read:packages`
as the password when prompted. Your account also needs read access to the
package. Keep the token out of the repository.

```sh
npm login --scope=@c3ry5 --auth-type=legacy --registry=https://npm.pkg.github.com
npm install @c3ry5/dictionaryofcolour
```

Use the scope for both the library and its JSON data.

```js
import { createDictionary } from '@c3ry5/dictionaryofcolour'
import data from '@c3ry5/dictionaryofcolour/wada.json' with { type: 'json' }

const wada = createDictionary(data)
console.log(wada.findCombinations({ contains: 'hermosa-pink' }))
```

### Develop and release

1. Work on `develop`. Run `npm test`, commit your changes and push to `origin develop`.
2. Open a [pull request from develop to main](https://github.com/c3ry5/dictionaryofcolour/compare/main...develop).
   Review the changes and merge when ready to publish. Keep the develop branch
   for future work. A merge commit keeps the two branches' shared history.
3. Check the [Actions run](https://github.com/c3ry5/dictionaryofcolour/actions).
   Pages deploys on every push to main. Website-only changes, including
   edits to `index.html` and `explorer.js`, leave the package version unchanged.
   The [release workflow](.github/workflows/publish.yml) runs only when the PR
   changes `src/`, `data/`, `package.json`, `package-lock.json` or `tsconfig.json`.
   Mixed site and package changes trigger both workflows. The release job tests the merged commit,
   creates a GitHub release with generated notes and publishes the npm package.
   It uses the built-in GitHub token. Direct pushes and unmerged PRs skip release.

The latest stable tag in the merged history determines the next patch version.
For example, `v0.1.1` leads to `v0.1.2`. The workflow commits both package
files on main and pushes the release commit and tag together after tests pass.
GitHub Actions needs permission to push to main. If develop has no new work,
the workflow also tries to fast-forward it. Otherwise merge main into develop
before the next release. To choose a higher version, run a command such as
`npm version 0.2.0 --no-git-tag-version` on develop and commit both package files.
If publishing fails after release creation, fix the registry issue and rerun
the failed job to reuse the same tag.

See [GitHub's npm registry guide](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry)
for authentication and package access details.
