export default function deepCompareKeys(
  obj1: Record<string, unknown>,
  obj2: Record<string, unknown>,
): boolean {
  // If the types are different, the objects can't have the same keys
  if (
    typeof obj1 !== 'object' ||
    typeof obj2 !== 'object' ||
    obj1 === null ||
    obj2 === null
  ) {
    return false;
  }

  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);

  // If the number of keys is different, return false
  if (keys1.length !== keys2.length) {
    return false;
  }

  // Check if all keys in obj1 are present in obj2
  for (const key of keys1) {
    if (!keys2.includes(key)) {
      return false;
    }

    // If the value is an object itself, recursively compare the keys
    if (typeof obj1[key] === 'object' && typeof obj2[key] === 'object') {
      if (
        !deepCompareKeys(
          obj1[key] as Record<string, unknown>,
          obj2[key] as Record<string, unknown>,
        )
      ) {
        return false;
      }
    }
  }

  return true;
}
