# OpenApiCoverage for NodeJS

Measures code coverage in terms of calls being made to an API specified by an OpenAPI specification.

## Installation

```
  npm install -D @berlund/openapicoverage
```

## Usage

Just import the Code coverage class and hand over your Axios instance to it. Then point it to your OpenApi specification and you're good to go:

```js
const axios = require('axios');
const { OpenApiCoverage } = require('@berlund/openapicoverage');

const axiosInstance = axios.create();
const coverage = OpenApiCoverage.use(axiosInstance).withSpecificationFromFile('./openapi.yaml');
```

Run your tests as usual, e.g.

```js
  it('should run', async() => {
      await axiosInstance.get('https://example.com/some/path');
      await axiosInstance.get('https://example.com/some/path');
      await axiosInstance.post('https://example.com/path/to/post', {data: 'foo'});
  })
```
### Multiple Axios instances

Multiple Axios instances can be chained:

```js
OpenApiCoverage.use(firstAxiosInstance).use(anotherAxiosInstance)
```

### Options for API definition

In case the path of your API calls isn't entirely defined in the API's paths but in the base path of your specification, a path prefix is accepted:

```js
.withSpecification(path, { pathPrefix: '/v1' })
```

### Report generation

Jest usually runs multiple processes to run tests in parallel. In order to aggregate the results from several test files, you need to specifiy a global teardown in your `jest.config.js`:

```js
module.exports = {
  globalTeardown: './teardown.js',
};
```

and define the teardown in `teardown.js` like this:

```js
const { OpenApiCoverage } = require('@berlund/openapicoverage')

module.exports = () => {
  OpenApiCoverage.aggregate()

};

```

#### Coverage report files


The aggregate function accepts some output options:

| Property| type|default| Description |
|------------|-------|--|-----------------------|
| reportFormat | `none` \| `html` \| `json` \| `table` | `none`| Some ugly `html` output,  the calculated coverage as a `json` object or some ascii formatted `table`
| outputPath | `string` | empty| A file path where output should be written to. Ignored if output format is set to none. Will default to the current working directory
|showZeroCounts| `boolean`|false| Include endpoints with a zero count in the reports


#### Coverage report on console

Furthermore options accepts `consoleOutput` which is set to `true` by default and will result a nicely formatted tabled printed to the console:

```
    ╔══════════════════════════════════╤════════╤════════╤═══════╗
    ║ Path                             │ Method │ Status │ Count ║
    ╟──────────────────────────────────┼────────┼────────┼───────╢
    ║ https://example.com/some/path    │ get    │ 200    │ 2     ║
    ╟──────────────────────────────────┼────────┼────────┼───────╢
    ║ https://example.com/path/to/post │ post   │ 202    │ 1     ║
    ╚══════════════════════════════════╧════════╧════════╧═══════╝
```



