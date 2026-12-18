import test from "node:test";
import assert from "node:assert/strict";
import {
  validateSlots,
  defaultAvailability,
  transitionBooking,
  initialBookings,
} from "../src/lib/model.ts";
test("default weekly schedule is valid", () =>
  assert.equal(validateSlots(defaultAvailability.days), null));
test("overlapping intervals are rejected even when entered out of order", () =>
  assert.match(
    validateSlots([
      {
        name: "Monday",
        enabled: true,
        slots: [
          { start: "12:00", end: "15:00" },
          { start: "10:00", end: "13:00" },
        ],
      },
    ])!,
    /overlap/,
  ));
test("adjacent intervals are accepted", () =>
  assert.equal(
    validateSlots([
      {
        name: "Monday",
        enabled: true,
        slots: [
          { start: "10:00", end: "13:00" },
          { start: "13:00", end: "15:00" },
        ],
      },
    ]),
    null,
  ));
test("end before start and empty enabled days cannot be saved", () => {
  assert.match(
    validateSlots([
      {
        name: "Tuesday",
        enabled: true,
        slots: [{ start: "18:00", end: "10:00" }],
      },
    ])!,
    /end time/,
  );
  assert.match(
    validateSlots([{ name: "Wednesday", enabled: true, slots: [] }])!,
    /at least one/,
  );
});
test("disabled days may have no slots", () =>
  assert.equal(
    validateSlots([{ name: "Sunday", enabled: false, slots: [] }]),
    null,
  ));
test("accept and decline move only the intended booking without mutating initial data", () => {
  const accepted = transitionBooking(initialBookings, "priya", "upcoming");
  assert.equal(accepted.find((b) => b.id === "priya")?.status, "upcoming");
  assert.equal(
    initialBookings.find((b) => b.id === "priya")?.status,
    "pending",
  );
  assert.equal(accepted.find((b) => b.id === "rohan")?.status, "pending");
  const declined = transitionBooking(accepted, "rohan", "declined");
  assert.equal(declined.find((b) => b.id === "rohan")?.status, "declined");
  assert.equal(declined.filter((b) => b.status === "pending").length, 0);
});
