# RestockBoard

**Burn the chat. Run the shop.**

Small shops in Indonesia run on WhatsApp supplier messages: rice, oil, eggs, prices and stock buried in text. RestockBoard turns that message into the exact screen the owner needs.

![RestockBoard](demo.png)

## What it does
- Parses supplier lines such as `Beras 5kg x 4 @ 68000 stok 2`
- Emits real **OpenUI Lang**, root first, streamed line by line
- Renders it with the official `@openuidev/react-lang` Renderer
- Shows urgent stock, units and order total
- Quantity steppers update every total instantly
- Copies a clean WhatsApp order or downloads CSV
- Warung, coffee shop and bakery presets; unreadable lines are surfaced, not guessed

## Honest architecture
This demo uses a local deterministic parser, so it runs free with no API key and no shop data leaves the browser. The generated interface is not a mockup: `RestockBoard` and `StockItem` are typed OpenUI components, and the visible screen is rendered from streamed OpenUI Lang. The same library can be driven by OpenUI Gateway when a server key is available.

## Run
```bash
npm install
npm run dev
npm test
npm run build
```

Built for the OpenUI Burn The Chat Buildathon, Application track.
