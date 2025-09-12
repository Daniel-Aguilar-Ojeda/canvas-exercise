"use strict";
export class RandomUtilies {
  static getRandomValue(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  static getRandomColorHex() {
    return (
      "#" +
      Math.floor(Math.random() * 16777215)
        .toString(16)
        .padStart(6, "0")
    );
  }

  static getRandomString(max){
    return Math.random().toString(36).substring(2, max);
  }
}
