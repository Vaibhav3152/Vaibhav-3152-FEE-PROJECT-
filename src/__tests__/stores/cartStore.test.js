import { useCartStore, getTotalItems, getTotalPrice } from "../../store/cartStore.js";

const phone = { id: 1, title: "Phone", price: 100, thumbnail: "p.png", description: "ignored" };
const case1 = { id: 2, title: "Case", price: 10.5, thumbnail: "c.png" };

beforeEach(() => {
  useCartStore.setState({ items: [] });
});

describe("cart store actions", () => {
  test("addItem adds a new product with quantity 1 and only the fields the cart needs", () => {
    useCartStore.getState().addItem(phone);
    expect(useCartStore.getState().items).toEqual([{ id: 1, title: "Phone", price: 100, thumbnail: "p.png", quantity: 1 }]);
  });

  test("adding the same product again increases the quantity (no duplicate line)", () => {
    const { addItem } = useCartStore.getState();
    addItem(phone);
    addItem(phone);
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].quantity).toBe(2);
  });

  test("changeQuantity adds or subtracts, and removes an item that reaches 0", () => {
    const { addItem, changeQuantity } = useCartStore.getState();
    addItem(phone);
    changeQuantity(1, 1);
    expect(useCartStore.getState().items[0].quantity).toBe(2);
    changeQuantity(1, -1);
    changeQuantity(1, -1);
    expect(useCartStore.getState().items).toEqual([]);
  });

  test("removeItem removes only that product", () => {
    const { addItem, removeItem } = useCartStore.getState();
    addItem(phone);
    addItem(case1);
    removeItem(1);
    expect(useCartStore.getState().items.map((i) => i.id)).toEqual([2]);
  });

  test("clearCart empties the cart", () => {
    const { addItem, clearCart } = useCartStore.getState();
    addItem(phone);
    addItem(case1);
    clearCart();
    expect(useCartStore.getState().items).toEqual([]);
  });

  test("totals come out right after several actions (add, remove, quantity)", () => {
    const { addItem, changeQuantity, removeItem } = useCartStore.getState();
    addItem(phone);
    addItem(phone);
    addItem(case1);
    changeQuantity(2, 2); // case x3
    expect(getTotalItems(useCartStore.getState().items)).toBe(5);
    expect(getTotalPrice(useCartStore.getState().items)).toBe(231.5);
    removeItem(1);
    expect(getTotalPrice(useCartStore.getState().items)).toBe(31.5);
  });

  test("the cart is saved in localStorage (persist middleware)", () => {
    useCartStore.getState().addItem(phone);
    const saved = JSON.parse(window.localStorage.getItem("nebula-cart"));
    expect(saved.state.items[0].title).toBe("Phone");
  });
});
