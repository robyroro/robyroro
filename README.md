<p>
<a href="https://robertvindgardos.com/">
<picture>
<source media="(prefers-reduced-motion: reduce) and (max-width: 600px), (prefers-reduced-motion: reduce) and (min-width: 768px) and (max-width: 920px)" srcset="https://raw.githubusercontent.com/robyroro/robyroro/portrait/portrait-phone-still.svg">
<source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/robyroro/robyroro/portrait/portrait-still.svg">
<source media="(max-width: 600px), (min-width: 768px) and (max-width: 920px)" srcset="https://raw.githubusercontent.com/robyroro/robyroro/portrait/portrait-phone.svg">
<img src="https://raw.githubusercontent.com/robyroro/robyroro/portrait/portrait.svg" width="100%" alt="Robert Vind-Gardoș. A portrait printed from commas, one for each GitHub contribution of the last year. The commas fly off, write out the year day by day and come back. I build web products and test what AI agents, search engines and programming languages can really do.">
</picture>
</a>
</p>

I live in Bucharest and co-founded [Recompensated](https://recompensated.com/), [STRAT Agency](https://stratagency.ro/en) and [CashoutPoint](https://cashoutpoint.com/). I also do independent research and write open-source tools, and I publish the data, including when it doesn’t work out.

The portrait is drawn again every day from my contributions. In the drawings below, a comma usually stands for something you can count too, such as a question or a test run.

## Research

<p>
<a href="https://robertvindgardos.com/research/glassrag">
<picture>
<source media="(prefers-reduced-motion: reduce) and (max-width: 600px), (prefers-reduced-motion: reduce) and (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/glassrag-phone-still.svg">
<source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/glassrag-still.svg">
<source media="(max-width: 600px), (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/glassrag-phone.svg">
<img src="./assets/readme/glassrag.svg" width="100%" alt="Search finds the first page. How do you reach the second? Two glasses hold 1,000 questions, a comma for each. Ordinary hybrid search finds both pages for 627. When glassrag follows the names in the pages it found, 126 commas move over and 5 are lost, which makes 748.">
</picture>
</a>
</p>

[glassrag](https://github.com/robyroro/glassrag) is a search engine for your own documents. After an ordinary search it looks at the names on the pages it found and brings in one more page, with plain rules and no language model. I tested that step on 1,000 HotpotQA questions it had not seen before. The test measures whether the right pages are found, not whether the final answer is right, and nobody outside has reviewed it yet.

Read [the study](https://robertvindgardos.com/research/glassrag), [the preprint](https://doi.org/10.5281/zenodo.25101043) or [the results](https://huggingface.co/datasets/robertvindgardos/glassrag-hotpotqa-results). To try it, `pip install glassrag`. It is pre-alpha.

<p>
<a href="https://robertvindgardos.com/research/tamp">
<picture>
<source media="(prefers-reduced-motion: reduce) and (max-width: 600px), (prefers-reduced-motion: reduce) and (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/tamp-phone-still.svg">
<source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/tamp-still.svg">
<source media="(max-width: 600px), (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/tamp-phone.svg">
<img src="./assets/readme/tamp.svg" width="100%" alt="A black block with the word Tamp on it pounds a piece of code. The same function takes 67 tokens in C, 61 in Rust, 50 in Python and 37 in Tamp. Ten small programs take 561, 500, 415 and 321.">
</picture>
</a>
</p>

[Tamp](https://github.com/robyroro/tamp) is a programming language I’m building for language models, which pay for code in tokens. Its compiler is written in Rust and produces native code. Shorter did not mean easier to write: Qwen2.5 7B got 32% of my exercises right in Tamp and 63% in Rust, while Gemma 4 26B scored 85% in both.

I counted with OpenAI’s o200k tokeniser, on ten small programs I wrote myself. These are research notes, not a reviewed paper. Read [how I tested it and what didn’t work](https://robertvindgardos.com/research/tamp).

<p>
<a href="https://robertvindgardos.com/research/lost-in-locale">
<picture>
<source media="(prefers-reduced-motion: reduce) and (max-width: 600px), (prefers-reduced-motion: reduce) and (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/lost-in-locale-phone-still.svg">
<source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/lost-in-locale-still.svg">
<source media="(max-width: 600px), (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/lost-in-locale-phone.svg">
<img src="./assets/readme/lost-in-locale.svg" width="100%" alt="What does an AI agent save when the page says 1.570,04? In one run it took the point for a decimal point and saved 1.57. With regional formats 56 of 431 runs went wrong, with the same values written plainly 19 of 431.">
</picture>
</a>
</p>

In Romanian, a point separates thousands. I gave an agent running on my own computer, Qwen3 4B, 48 office tasks with amounts and dates written in regional formats or plainly. Each comma is a run: red saved something nobody asked for, white saved nothing. In 14 of the red ones it had read the thousands point as a decimal point.

The difference is not proven. It is one small model, six kinds of task and an interval that includes zero, and the preprint has not been peer reviewed. Read [Lost in Locale](https://robertvindgardos.com/research/lost-in-locale), [the preprint](https://doi.org/10.5281/zenodo.24058113) or [every run](https://huggingface.co/datasets/robertvindgardos/lost-in-locale).

## Tools

<p>
<a href="https://github.com/robyroro/romania-mcp">
<picture>
<source media="(prefers-reduced-motion: reduce) and (max-width: 600px), (prefers-reduced-motion: reduce) and (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/romania-mcp-phone-still.svg">
<source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/romania-mcp-still.svg">
<source media="(max-width: 600px), (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/romania-mcp-phone.svg">
<img src="./assets/readme/romania-mcp.svg" width="100%" alt="A map of the companies in Romania, printed from commas. One of them grows and shows real answers from romania-mcp: ROMGAZ is registered for VAT and active, an IBAN has a typo, one euro is 5.3492 lei.">
</picture>
</a>
</p>

[romania-mcp](https://github.com/robyroro/romania-mcp) lets an AI assistant check a Romanian company in public registers: VAT status, accounts, court cases, public contracts. If a source doesn’t answer, it says so. The answers in the drawing are real, from 23 December 2026. To install it, `pip install romania-mcp-server`.

<sub>The map uses ONRC data published on [data.gov.ro](https://data.gov.ro/) under the CC BY 4.0 licence.</sub>

<p>
<a href="https://github.com/robyroro/project-ghost">
<picture>
<source media="(prefers-reduced-motion: reduce) and (max-width: 600px), (prefers-reduced-motion: reduce) and (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/shade-phone-still.svg">
<source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/shade-still.svg">
<source media="(max-width: 600px), (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/shade-phone.svg">
<img src="./assets/readme/shade.svg" width="100%" alt="Shade cuts the trackers off the links you open. Three links arrive with a long tail of tracking parameters. The 67 names on Shade’s list are cut off and pile up at the bottom, and the clean links remain.">
</picture>
</a>
</p>

[Shade](https://github.com/robyroro/project-ghost) is a browser built on Chromium that blocks ads and strips tracking identifiers from links, without an extension. It is pre-alpha: the code is public, but there is no version to download yet. In the repository it still goes by its working name, Ghost.

## Companies

<p>
<a href="https://recompensated.com/">
<picture>
<source media="(prefers-reduced-motion: reduce) and (max-width: 600px), (prefers-reduced-motion: reduce) and (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/recompensated-phone-still.svg">
<source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/recompensated-still.svg">
<source media="(max-width: 600px), (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/recompensated-phone.svg">
<img src="./assets/readme/recompensated.svg" width="100%" alt="A walk through Recompensated: the home page in light and dark, the member account with a balance of 1,250 points and the cash-out page. The pointer is a comma, and each page opens in the shape of one.">
</picture>
</a>
</p>

[Recompensated](https://recompensated.com/) is a rewards platform: you complete offers, play games or answer surveys and receive points. I have run the company since June 2026. In the first seven months we reached more than 30,000 monthly active users and 33 international partners.

This is the design we are working on now, with test data. It has not replaced the public site yet. Meet [the team](https://recompensated.com/team).

<p>
<a href="https://stratagency.ro/en">
<picture>
<source media="(prefers-reduced-motion: reduce) and (max-width: 600px), (prefers-reduced-motion: reduce) and (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/strat-phone-still.svg">
<source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/strat-still.svg">
<source media="(max-width: 600px), (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/strat-phone.svg">
<img src="./assets/readme/strat.svg" width="100%" alt="STRAT Agency. Seven coloured layers fall one by one and stack up into the S of the logo. Brands, websites and digital products, built layer by layer. Co-founder since August 2026.">
</picture>
</a>
</p>

At [STRAT Agency](https://stratagency.ro/en) I design and develop websites, run Meta and Google campaigns, do the SEO and write the automated reports in Python.

<p>
<a href="https://cashoutpoint.com/">
<picture>
<source media="(prefers-reduced-motion: reduce) and (max-width: 600px), (prefers-reduced-motion: reduce) and (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/cashoutpoint-phone-still.svg">
<source media="(prefers-reduced-motion: reduce)" srcset="./assets/readme/cashoutpoint-still.svg">
<source media="(max-width: 600px), (min-width: 768px) and (max-width: 920px)" srcset="./assets/readme/cashoutpoint-phone.svg">
<img src="./assets/readme/cashoutpoint.svg" width="100%" alt="CashoutPoint. The infinity sign of the logo draws itself while two counters roll up to 98,524 completed offers and 12,813 accounts, in December 2026. Co-founder and web developer since December 2020.">
</picture>
</a>
</p>

[CashoutPoint](https://cashoutpoint.com/) was my first rewards platform. I built the website and led the relaunch. The two numbers come from the public counter on its homepage.

## More code

- [asmwatch](https://github.com/robyroro/asmwatch) is a Linux system monitor written in x86-64 Assembly, with no libc.
- [osint-mcp](https://github.com/robyroro/osint-mcp) gives AI assistants fifteen tools for investigating domains and websites.
- [PersonaMCP](https://github.com/robyroro/PersonaMCP) turns your own chat exports into writing context for AI agents. The archive stays on your machine.
- [MCP Sentinel](https://github.com/robyroro/mcp-sentinel/tree/agent/initial-mcp-sentinel-implementation) checks what an AI agent asks of its tools and calls a person when something is risky.
- [LibreReward Bridge](https://github.com/robyroro/libreward-bridge) sends a reward through a single-use link without learning who got it. It is a prototype, with no real money.
- [InvariantForge](https://github.com/robyroro/InvariantForge) remembers a project’s security rules when the code changes.
- [Luciu](https://robertvindgardos.com/research/luciu) measures how much water is left in 912 Romanian lakes. The study is finished, the code and data are not published yet.

## Write to me

At [robert@recompensated.com](mailto:robert@recompensated.com). I’m also on [my website](https://robertvindgardos.com/) ([in Romanian](https://robertvindgardos.com/ro)), [LinkedIn](https://www.linkedin.com/in/robert-vind-gardos), [ORCID](https://orcid.org/0009-0003-4136-613X) and [Hugging Face](https://huggingface.co/robertvindgardos).

<sub>Every drawing on this page is a single SVG file with no script inside. The code that draws them is in [tools/readme](./tools/readme).</sub>
