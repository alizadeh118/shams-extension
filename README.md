# Shams Extension

Shams Extension is a Chrome extension aimed at improving productivity
by converting Gregorian dates to Shamsi dates on the fly.

## Usage

You can install the Shams Extension directly from the Chrome Web Store:
https://chromewebstore.google.com/detail/shams/diobklpmaacjjnadnffcmhpmjlaleakk

## Installation

1. Clone the repository:
    ```bash
    git clone https://github.com/alizadeh118/shams-extension.git
    ```

1. Install dependencies:
    ```bash
    pnpm install
    ```

1. Build the project:
    ```bash
    pnpm build          # Chrome (MV3)
    pnpm build:firefox  # Firefox (MV2)
    ```

1. Load the extension in your browser:
    - Navigate to `chrome://extensions` in Chrome (or equivalent for your browser).
    - Enable Developer Mode.
    - Click "Load Unpacked" and select the `.output/chrome-mv3` directory.

## Development

Dates with years below 1700 or Persian month names are ignored to avoid
converting dates that are already Persian. This is a heuristic: Gregorian
dates before 1700 are also ignored. Persian and Arabic digits are supported
and do not, by themselves, determine the calendar. Two-digit years retain
the existing interpretation as 20xx.

To start development with live reloading:

```bash
pnpm dev          # Chrome
pnpm dev:firefox  # Firefox
```

This project is built with [WXT](https://wxt.dev).

## Tests

Run the tests with Node.js 22 or newer:

```bash
pnpm test
```

The suite uses Node's built-in test runner, with no additional dependencies.
It covers date parsing, ordinal days (`st`, `nd`, `rd`, `th`), and conversion
from the format returned by `moment-guess` to a Persian date.

## Contributing

Contributions are welcome! To contribute:

1. Fork the repository.
1. Create a feature branch.
1. Submit a pull request with detailed explanations of your changes.

## License

This project is licensed under the MIT License. See the LICENSE file for more details.
