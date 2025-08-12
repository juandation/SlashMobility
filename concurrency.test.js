const concurrentFetch = require('./src/concurrency');
const fetch = require('node-fetch');

// Mock setup for fetch
let inFlightRequests = 0;
let maxInFlightRequests = 0;

const mockFetch = jest.fn((url) => {
	inFlightRequests++;
	maxInFlightRequests = Math.max(maxInFlightRequests, inFlightRequests);

	return new Promise((resolve) => {
		setTimeout(() => {
			inFlightRequests--;
			resolve({
				ok: true,
				json: () => Promise.resolve({ url })
			});
		}, 50);
	});
});

describe('concurrentFetch (Unit Tests)', () => {
	beforeEach(() => {
		inFlightRequests = 0;
		maxInFlightRequests = 0;
		mockFetch.mockClear();
	});

	test('should not exceed max concurrency limit', async () => {
		const urls = Array.from({ length: 10 }, (_, i) => `https://url.com/${i}`);
		const maxConcurrency = 3;

		await concurrentFetch(urls, maxConcurrency, mockFetch);

		expect(maxInFlightRequests).toBe(maxConcurrency);
	});

	test('should fetch all URLs and return results in order', async () => {
		const urls = [
			'https://url.com/1',
			'https://url.com/2',
			'https://url.com/3'
		];
		const results = await concurrentFetch(urls, 2, mockFetch);

		expect(results.length).toBe(3);
		expect(results[0].value.url).toBe('https://url.com/1');
		expect(results[2].value.url).toBe('https://url.com/3');
		expect(mockFetch).toHaveBeenCalledTimes(3);
	});

	test('should handle fetch errors gracefully', async () => {
		mockFetch.mockImplementationOnce((url) =>
			Promise.reject(new Error('Network Error'))
		);

		const urls = ['https://url.com/fail', 'https://url.com/success'];
		const results = await concurrentFetch(urls, 2, mockFetch);

		expect(results[0].status).toBe('rejected');
		expect(results[0].reason).toBe('Network Error');
		expect(results[1].status).toBe('fulfilled');
	});

	test('should cap concurrency to the number of URLs if maxConcurrency is too high', async () => {
		const urls = ['https://url.com/1', 'https://url.com/2'];
		const maxConcurrency = 5;

		await concurrentFetch(urls, maxConcurrency, mockFetch);

		expect(mockFetch).toHaveBeenCalledTimes(2);
		expect(maxInFlightRequests).toBe(2);
	});
});

describe('concurrentFetch (Integration Tests)', () => {
	test('should fetch from multiple real APIs successfully', async () => {
		const urls = [
			'https://jsonplaceholder.typicode.com/todos/1',
			'https://pokeapi.co/api/v2/pokemon/ditto',
			'https://rickandmortyapi.com/api/character/2',
			'https://randomuser.me/api/',
			'https://catfact.ninja/fact'
		];
		const results = await concurrentFetch(urls, 5, fetch);

		expect(results.length).toBe(5);
		results.forEach((result) => {
			expect(result.status).toBe('fulfilled');
		});
	});
});
