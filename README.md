# ISLO website mockup

    python app.py        # then open http://127.0.0.1:5000

Needs Python 3 and Flask (`pip install flask`). A demo, not a shop: orders are kept in memory,
nothing is charged, and the tracker advances on a timer (about 30 seconds).

Change flavors, prices, extras, delivery fee, time slots and tracker timings at the top of `app.py`.
Extras and the delivery fee are placeholders; flavors and prices come from the website guide.
Design, fonts, photo and logo come from the guide HTML (font licenses: `static/fonts/LICENSE.txt`).

## Netlify (static copy)

    python build_static.py      # writes site\ from the same menu, prices and pages
    python serve_site.py        # local preview at http://127.0.0.1:5002

Publish the `site` folder (drag it onto Netlify, or connect this repo: `netlify.toml` already sets the publish directory to `site`).
In this copy the order and tracker live in the visitor's browser: nothing reaches a kitchen,
and a tracking link only works in the browser that placed the order.
Re-run `build_static.py` after changing `app.py`, the templates or `static/`.
