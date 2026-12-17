# AR Digital

Portfolio and service site. Astro, plain CSS, Three.js for the 3D hero and GSAP for the scroll animations.

```
npm install
npx astro dev --background   # local server
npm run build                # output in dist/
```

| To change | Edit |
| --- | --- |
| Name, email, social links, WhatsApp, gallery projects, prices | `src/data/site.ts` |
| Service pages (all seven come from one template) | `src/data/services.ts` |
| Tech stack (homepage tabs and the full list) | `src/data/stack.ts`, with one logo per tool in `public/logos/` |
| Colours and type | top of `src/styles/site.css` |
| Homepage animations | `src/scripts/home.ts` |
| 3D gold rings round the hero circle (Three.js) | `src/scripts/scene.ts` |
| Your photo | replace `src/assets/me.png` (transparent background). If the pose or name changes, adjust the numbers in `.pin` in `site.css` |
| Concept websites in the gallery | `public/concepts/`, with screenshots in `src/assets/work/` |

## Contact form

Without a key, the form opens the visitor's email app with the message filled in. To receive messages
directly, create a free access key at web3forms.com and set `PUBLIC_WEB3FORMS_KEY` in Vercel's
environment variables (and in a local `.env`), then redeploy.
