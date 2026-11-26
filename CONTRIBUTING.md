# Contributing

Thanks for your interest in **Allied School Challan Generator** — *Developed by Syed Muhammad Tayyab*.

## How to contribute

1. **Fork** the repository and create your branch from `main`.
   ```bash
   git checkout -b feature/your-idea
   ```
2. Make your change. This is a **vanilla HTML/CSS/JS** project — no build step. Just edit and open `index.html`.
3. Test in **Chrome** and **Edge**: import a sample file from `samples/`, print, and download a PDF.
4. Keep the **challan layout pixel-accurate** — sizes are in `mm`/`pt` on purpose.
5. **Commit** with a clear message (`feat:`, `fix:`, `docs:`…), **push**, and open a **Pull Request**.

## Guidelines

- Do **not** change the locked school identity (school name, campus, address).
- Keep everything **offline** — no new network/CDN dependencies; bundle libraries in `lib/`.
- Match the existing code style (2-space indent, small focused functions).
- One feature/fix per PR where possible.

## Reporting bugs

Open an issue using the **Bug report** template and include your browser, steps, and a screenshot.
