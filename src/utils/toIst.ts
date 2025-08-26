// utils/time.ts
export function toIST(date: Date) {
    return new Date(
      date.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
    );
  }
  