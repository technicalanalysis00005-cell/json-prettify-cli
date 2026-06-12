# JSON Prettify CLI

A lightweight command-line tool for formatting and validating JSON data with syntax highlighting and multiple output modes.

## Features

- 🎨 Syntax highlighting with customizable color schemes
- 📏 Configurable indentation (2, 4, or 8 spaces)
- ✅ JSON validation with helpful error messages
- 📋 Multiple output modes: pretty, compact, minimal
- 🔍 Key path extraction and filtering
- 📊 Statistics mode (object depth, key count, size)
- 🚀 Fast performance with streaming support

## Installation

```bash
npm install -g json-prettify-cli
```

Or use directly with npx:

```bash
npx json-prettify-cli input.json
```

## Usage

### Basic prettify:
```bash
json-prettify input.json
```

### Compact mode (single line):
```bash
json-prettify input.json --compact
```

### Custom indentation:
```bash
json-prettify input.json --indent 2
```

### Validate only:
```bash
json-prettify input.json --validate
```

### Extract specific keys:
```bash
json-prettify input.json --extract "user.name,user.email"
```

### Show statistics:
```bash
json-prettify input.json --stats
```

### Pipe from stdin:
```bash
curl https://api.example.com/data | json-prettify
```

## Options

| Flag | Description | Default |
|------|-------------|---------|
| `--compact` | Output as single line | false |
| `--indent <n>` | Spaces for indentation (2, 4, 8) | 4 |
| `--validate` | Validate JSON without output | false |
| `--stats` | Show JSON statistics | false |
| `--extract <paths>` | Extract specific key paths | - |
| `--no-color` | Disable syntax highlighting | false |
| `--sort-keys` | Sort object keys alphabetically | false |

## Examples

### Prettify API response:
```bash
curl -s https://api.github.com/users/octocat | json-prettify
```

### Validate and show stats:
```bash
json-prettify package.json --stats
```

### Extract nested fields:
```bash
json-prettify data.json --extract "config.database.host,config.database.port"
```

### Format and sort keys:
```bash
json-prettify messy.json --sort-keys > clean.json
```

## Development

```bash
# Clone repository
git clone https://github.com/technicalanalysis00005-cell/json-prettify-cli.git
cd json-prettify-cli

# Install dependencies
npm install

# Run tests
npm test

# Run locally
node index.js test.json
```

## License

MIT License - see LICENSE file for details

## Contributing

Contributions welcome! Please open an issue or submit a pull request.

## Author

technicalanalysis00005-cell
