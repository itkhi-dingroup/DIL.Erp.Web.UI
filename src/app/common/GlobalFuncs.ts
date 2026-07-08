export class GlobalFuncs {

  private static getRandomNumbers(arraySize: number, maxRange: number): number[] {
    const array: number[] = Array(arraySize)
      .fill(undefined)
      .map(() => Math.floor(maxRange * Math.random()));
    return array;
  }

  static getRandomNumber(maxRange: number) {
    if (maxRange > 2)
      maxRange -= 1;
    return this.getRandomNumbers(1, maxRange)[0];
  }

  static setCurrencyFormat(curr: number): number {
    if (curr.toString().includes('.'))
      return parseFloat(curr.toFixed(2));
    else return parseFloat(parseInt(curr.toString() + '.00').toFixed(2));
  }

  static formatDate(date: any): string {
    const d = new Date(date);
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    const year = d.getFullYear();
    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;
    return [year, month, day].join('-');
  }

  static formatDate2(date: Date) {
    return (
      [
        date.getFullYear(),
        this.padTo2Digits(date.getMonth() + 1),
        this.padTo2Digits(date.getDate())
      ].join('-')
      //  +
      // ' ' +
      // [
      //     this.padTo2Digits(date.getHours()),
      //     this.padTo2Digits(date.getMinutes()),
      //     this.padTo2Digits(date.getSeconds()),
      // ].join(':')
    );
  }

  static formatDate3(dt: string) {
    let dd = dt.substring(0, 2);
    let mm = dt.substring(3, 5);
    let yyyy = dt.substring(6, 10);

    return [yyyy, mm, dd].join('-');
    // let finalDate = [yyyy, mm, dd].join('-');
    // console.log(dd);
    // console.log(mm);
    // console.log(dd);
    // console.log(finalDate);
  }

  // ✅ Defining a reusable function
  private static padTo2Digits(num: number) {
    return num.toString().padStart(2, '0');
  }

  static validateValue(value: any): boolean {
    if (value === undefined || value === '' || value === null)
      return false;
    return true;
  }
}

