# Building Sara AI

This case study follows Sara AI, an English exam preparation product by Sara Labs sp. z o.o., from its first prototype to a market experiment with Polish students. It covers the team’s rebuild, the design of the adaptive diagnostic and the decisions that followed the experiment.

- Case study in [English](docs/index.html) and [Polish](docs/pl/index.html)
- [Product screenshots](docs/screens/index.html)
- [Technical deep dive](docs/technical/index.html)
- [Interactive demos](docs/demo/index.html)
- [Recruitment PDF in English](docs/downloads/Sara-AI-Case-Study-EN.pdf) and [in Polish](docs/downloads/Sara-AI-Case-Study-PL.pdf)

## Preview

Run this command from the project directory and open [the local case study](http://127.0.0.1:8081/).

```sh
python3 -m http.server 8081 --bind 127.0.0.1 --directory docs
```

The website has no build step or runtime dependencies. JavaScript runs the two demonstrations and enhances the roadmap. The case study and technical write-up are available without it.

Run the demonstrator tests with Node.js.

```sh
node --test tests/*.test.mjs
```

## GitHub Pages

In GitHub, open **Settings → Pages**, choose **Deploy from a branch**, and select `main` and `/docs`. GitHub reports the public site URL after the first deployment. The site uses relative paths and works under `/sara-ai-public/`.


## Rights

Sara AI belongs to Sara Labs sp. z o.o. The demos use independent educational code and invented examples. They illustrate concepts and produce no validated language or exam result. See the [rights and attribution notice](NOTICE.md).
