import { useActivityStore, MAX_RECENT, MAX_ACTIVITY } from "../../store/activityStore.js";

beforeEach(() => {
  useActivityStore.getState().clearActivity();
});

describe("activity store", () => {
  test("recordLaunch counts launches per app", () => {
    const { recordLaunch } = useActivityStore.getState();
    recordLaunch("notes");
    recordLaunch("notes");
    recordLaunch("shop");
    expect(useActivityStore.getState().launches).toEqual({ notes: 2, shop: 1 });
  });

  test("recent apps: newest first, no duplicates, limited length", () => {
    const { recordLaunch } = useActivityStore.getState();
    ["a", "b", "c", "a"].forEach(recordLaunch);
    expect(useActivityStore.getState().recent).toEqual(["a", "c", "b"]);

    ["d", "e", "f", "g"].forEach(recordLaunch);
    expect(useActivityStore.getState().recent).toHaveLength(MAX_RECENT);
    expect(useActivityStore.getState().recent[0]).toBe("g");
  });

  test("logActivity puts the newest entry first and caps the log", () => {
    const { logActivity } = useActivityStore.getState();
    logActivity("first");
    logActivity("second", "shop");
    const [newest, older] = useActivityStore.getState().activity;
    expect(newest).toMatchObject({ text: "second", type: "shop" });
    expect(older).toMatchObject({ text: "first", type: "app" });
    expect(typeof newest.time).toBe("number");
    expect(newest.id).not.toBe(older.id);

    for (let i = 0; i < MAX_ACTIVITY + 10; i++) logActivity("x" + i);
    expect(useActivityStore.getState().activity).toHaveLength(MAX_ACTIVITY);
  });

  test("recordOrder adds up the number of orders and the money spent", () => {
    const { recordOrder } = useActivityStore.getState();
    recordOrder(10.1);
    recordOrder(20.2);
    expect(useActivityStore.getState()).toMatchObject({ ordersPlaced: 2, totalSpent: 30.3 });
  });

  test("clearActivity resets everything", () => {
    const { recordLaunch, logActivity, recordOrder, clearActivity } = useActivityStore.getState();
    recordLaunch("notes");
    logActivity("x");
    recordOrder(5);
    clearActivity();
    expect(useActivityStore.getState()).toMatchObject({ launches: {}, recent: [], activity: [], ordersPlaced: 0, totalSpent: 0 });
  });
});
