# G×U charm models

Open index.html or CharmMotion.html directly in a WebGL browser. The models directory contains six products in three finishes. Use an environment map for metallic reflections.

## Integrate into your existing builder

Use a bundler with WebP URL imports (Vite or the esbuild setup here). Keep upload/ next to charms.js.

```js
import {buildCharm} from './charms.js';

async function buildProductGeometry(id, matEdition, hardwareMat) {
  const product = await buildCharm(id, {matEdition, hardwareMat});
  charmRootGroup.add(product);
  return product.userData.attachmentY;
}
```

Await the call before positioning other accessories. The eyelet is already included. attachmentY is its upper edge in local units. IDs are cream, tube, mist, red, blue and serum. Use original, metallic or softtoy for matEdition. Other values use original. The supplied hardware material is shared. Remove the old group before swapping models.

Measurements are proportional, with no real-world scale. The reverse faces are inferred. Light and reflections in the supplied label photos remain in the prints. These models are intended for display.

To rebuild after editing, run npm ci then bash build.sh in this directory. The viewer uses Three.js r160.
The optional chain is posed in place. The lower loop on the red bottle is decorative. Artwork masks are generated from the included photos at load time.

## Material notes

All finishes use the same source meshes and base artwork. Soft Toy in the viewer uses a modified shell shader from Patrick Rathje’s Plushies 0.1.0-alpha.0. See fabric.js and PLUSHIES-LICENSE.txt. The shader extends the fabric beyond the underlying surface. For standard GLB export use buildCharm(id, {matEdition:"softtoy",portable:true}). GLBs use sheen and a normal map because the custom shader requires Three.js. The other two finishes use standard materials.

Run node verify.cjs to compare the geometry, transforms, texture coordinates and base artwork of all three GLBs for each product.

## Mascots
mascots.js maps Dry Touch to the pink bunny, SuperUV to the light-blue owl, UV Mist to the black cat, Ruby Heart to the red heart character, Royal Moon to the royal-blue penguin and Vitamin C to the yellow fox. The original source WebPs retain their rings. The label renderer clips these out before mapping each character to the product. Product hardware remains separate.
Metallic uses polished chrome and a dedicated studio reflection environment in the HTML viewer. External GLB viewers supply their own lighting.

## Back ID editor
Select Back ID or type into the field to preview the label. Each product remembers up to 12 characters across finishes in browser local storage where available. Clear restores the default collector label. Download GLB includes the current ID. The 18 bundled models have default labels. Engraving and stitches are simulated with textures, not physical cuts or thread geometry.

After building a product, import {backLabel} from './back.js' and call backLabel(product, matEdition, text, portable) with the same portable flag as buildCharm. Call again to refresh the texture.

## Four-step customisation
Select a silhouette, finish, optional dangle and hardware finish. Each product holds its choices separately during a session. Select Back ID to replace the product name. The description and COLLECTOR BAG CHARM remain fixed. Only the personalised names persist across sessions where browser storage is available.
Import {trim} from './trim.js' and call trim(product, {cap:-1,dangle:0,metal:0}) after building the product. Cap indices 1–5 select coral ruby, royal blue, mirror silver, champagne gold or matte black. Use -1 for the original palette. Dangle indices 0–7 select split ring alone, crescent moon, fox tail, ruby heart, star, Garnier medallion, mini carrot or blue full moon. Hardware indices 0–2 select silver, gold or rose gold. Soft Toy uses fabric cap colours. The included models have a silver split ring and no pendant. Use Download GLB for personalised models.

The viewer animates the four-link chain with a damped pendulum. GLB downloads use a static pose.
Step 1 combines product and material selection. Only the spin button toggles automatic rotation.

## Mix & Match Studio
After Back ID, select Mix & Match. Choose a bag and up to three extra charms per attachment spot (four spots, numbered left to right). The six character charms use rounded 3D parts with projected front artwork and inferred side and rear surfaces. The other 16 designs use layered, two-sided cutouts. All use 3D silver clasps. Select a charm again to remove it. Edit charm returns to Back ID. GLB export includes the personalized product and its hardware only. Run bash build.sh to rebuild CharmMotion.html.
