// Arrange block and total.

const LETTERS = Array.from({ length: 26 }, (_, i) =>
	String.fromCharCode(65 + i)
);
const blockSizes = Array.from({ length: 7 }, (_, i) => 10 ** (6 - i) * 26 ** i);
const prefixSizes = blockSizes.map((_, i, arr) =>
	arr.slice(0, i + 1).reduce((sum, v) => sum + v, 0)
);

const TOTAL = prefixSizes[6];

function getPlate(n) {
	if (n < 0 || n >= TOTAL) throw new RangeError('Index out of range');

	// 1. Find block: number of letters = index in prefixSizes
	const block = prefixSizes.findIndex((limit) => n < limit);

	const blockStart = block ? prefixSizes[block - 1] : 0;
	const offset = n - blockStart;

	// 2. Split into numeric part and letter part
	const numDigits = 6 - block;
	const numBase = 10 ** numDigits;
	const letterIndex = Math.floor(offset / numBase);
	const numIndex = offset % numBase;

	// 3. Build numeric part
	const digits = numDigits ? String(numIndex).padStart(numDigits, '0') : '';

	// 4. Convert letterIndex to base-26 string
	let letters = '';
	for (let x = letterIndex, k = 0; k < block; k++) {
		letters = LETTERS[x % 26] + letters;
		x = Math.floor(x / 26);
	}
	// 5.
	return digits + letters;
}

console.log(getPlate(10000001));
// console.log(getPlate(10000001));
// console.log(getPlate(10000001));
// console.log(getPlate(343434));
// console.log(getPlate(2399009));
// console.log(getPlate(100000001));
// console.log(getPlate(23399009));
// console.log(getPlate(10000001));
// console.log(getPlate(201363135));

// console.table(blockSizes);
// console.table(prefixSizes);
// console.log(TOTAL);
