# Bloom Portfolio Management

Function 07 of Bloom, a set of separate tools for Indian markets. This one works entirely on its own.

Track Indian shares from your trades: value, yearly return, capital gains tax and trading charges.

## What it does

- Value, gain, last-session change, and share of each company and sector
- First in, first out matching with bonus issues, splits and dividends
- Yearly return (XIRR) from the date of every payment
- Short-term and long-term gains by financial year, loss set-off, the yearly exemption, surcharge cap and cess
- The 31 January 2018 price rule for older shares
- When each unsold holding turns long-term
- STT, stamp duty, exchange charge, SEBI fee and GST on any trade
- Positions file for the risk management tool

## Use it

**On a phone, tablet or computer.** Serve this folder from any web host, GitHub Pages included, and open `index.html`. Your browser can install it to the home screen, and it keeps working offline. Files you load stay on your device.

**On your own computer.** With Node 22.13 or newer and nothing to install:

```sh
npm start        # opens a local server and prints its address
npm test
node cli.js src/sample.json
```

Opening `index.html` by double-clicking does not work, because browsers block script modules on `file://` pages. Use `npm start`.

**From code.**

```js
import { run } from "./src/index.js";
const { summary, records, notes } = run(input);
```

`input` is `{ quotes, transactions, holdings, companies, estimateCharges, brokerage, taxYear, losses }`. A transaction is `{ type: "buy" | "sell", instrument, date, quantity, price, stt, charges, fmv2018 }`, `{ type: "bonus" | "split", instrument, date, from, to }` or `{ type: "dividend", instrument, date, amount }`. Without transactions, give `holdings` as `[{ instrument, quantity, unitCost }]`. `records` are the open positions, in the shape function 08 reads.

## Data

The page opens with sample data: invented companies, prices and events, always labelled. Load a broker tradebook or holdings file and a price file as CSV, or type trades in by hand.

## Rules and rates

`src/rules.js` holds capital gains rates by sale date, and `src/charges.js` holds STT, stamp duty and fees by trade date. When a Budget or circular changes one, add a new dated entry and keep the old one.

## Files

| Path | Holds |
|---|---|
| `src/index.js` | The calculations. No network, storage or clock |
| `src/rules.js` | Dated rates and contract terms, each with its source |
| `src/page.js` | The page |
| `src/lib.js`, `src/kit.js`, `src/kit.css` | File reading, statistics, forms and charts |
| `shared/` | Unmodified copies of the Bloom contract files |
| `server.js` | Optional server for the Bloom dashboard (`POST /v2/run`) |
| `test/` | Tests, including published worked examples where there are any |

For study and record keeping. Not investment or tax advice. It places no orders.
