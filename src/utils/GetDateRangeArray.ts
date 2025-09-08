export function getDateRangeArray(start: Date, end: Date) {
  const arr: Date[] = [];

  // Safety check for invalid dates
  if (!start || !end || isNaN(start.getTime()) || isNaN(end.getTime())) {
    return arr;
  }

  // Swap dates if they're in wrong order
  if (start > end) {
    [start, end] = [end, start];
  }

  let dt = new Date(start);
  const today = new Date();

  const MAX_ITERATIONS = 365;
  let iterations = 0;

  const addDay = () => {
    if (dt > today) {
      return;
    }
    arr.push(new Date(dt));
    dt = new Date(dt.setDate(dt.getDate() + 1));
  };

  while (dt <= end && iterations < MAX_ITERATIONS) {
    addDay();
    iterations++;
  }

  arr.reverse();
  return arr;
}
