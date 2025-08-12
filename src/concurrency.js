const nodeFetch = require('node-fetch');

async function concurrentFetch(urls, maxConcurrency, options = {}) {
	const { timeout = 8000, fetch = nodeFetch } = options;

	if (maxConcurrency > urls.length) {
		maxConcurrency = urls.length;
	}
	const results = new Array(urls.length);
	const urlQueue = [...urls.entries()];

	async function worker() {
		while (urlQueue.length > 0) {
			const [index, url] = urlQueue.shift();
			try {
				const response = await Promise.race([
					fetch(url),
					new Promise((_, reject) =>
						setTimeout(() => reject(new Error('Request timed out')), timeout)
					)
				]);
				if (!response.ok)
					throw new Error(`HTTP error! status: ${response.status}`);
				results[index] = { status: 'fulfilled', value: await response.json() };
			} catch (error) {
				results[index] = { status: 'rejected', reason: error.message };
			}
		}
	}

	const workerPromises = Array.from(
		{ length: Math.min(maxConcurrency, urls.length) },
		worker
	);
	await Promise.all(workerPromises);

	return results;
}

// Test case
async function testConcurrency() {
	console.log('Running concurrency test...');
	const urls = [
		'https://jsonplaceholder.typicode.com/todos/1',
		'http://slowwly.robertomurray.co.uk/delay/10000/url/https://httpbin.org/delay/1', // This will time out
		'https://pokeapi.co/api/v2/pokemon/ditto',
		'https://rickandmortyapi.com/api/character/2',
		'https://randomuser.me/api/',
		'https://catfact.ninja/fact'
	];
	const maxConcurrency = 3;

	const results = await concurrentFetch(urls, maxConcurrency, {
		timeout: 5000
	});
	console.log('Test results:');
	console.log(results);
}

testConcurrency();

module.exports = concurrentFetch;
