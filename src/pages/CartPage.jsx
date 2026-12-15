import { useState } from "react";
import { Link } from "react-router-dom";
import { useCartStore } from "../store/cartStore.js";
import { useActivityStore } from "../store/activityStore.js";
import { getTotalItems, getTotalPrice, formatPrice } from "../utils/cart.js";
import { safeImageUrl } from "../utils/safeUrl.js";
import { useToast } from "../context/ToastContext.jsx";
import Modal from "../components/ui/Modal.jsx";
import { EmptyMessage } from "../components/ui/StatusMessage.jsx";

function CartItem({ item, onChangeQuantity, onRemove }) {
  return (
    <li className="card cart-item">
      <img src={safeImageUrl(item.thumbnail)} alt="" className="cart-item__image" />
      <div className="cart-item__info">
        <strong>{item.title}</strong>
        <span className="hint">{formatPrice(item.price)} each</span>
      </div>
      <div className="row">
        <button type="button" className="btn btn--sm" aria-label={"One less " + item.title} onClick={() => onChangeQuantity(item.id, -1)}>
          -
        </button>
        <span aria-label={"Quantity " + item.quantity}>{item.quantity}</span>
        <button type="button" className="btn btn--sm" aria-label={"One more " + item.title} onClick={() => onChangeQuantity(item.id, 1)}>
          +
        </button>
      </div>
      <strong>{formatPrice(item.price * item.quantity)}</strong>
      <button type="button" className="btn btn--sm btn--danger" aria-label={"Remove " + item.title} onClick={() => onRemove(item.id)}>
        Remove
      </button>
    </li>
  );
}

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const changeQuantity = useCartStore((state) => state.changeQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const { showToast } = useToast();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const totalItems = getTotalItems(items);
  const totalPrice = getTotalPrice(items);

  function placeOrder() {
    const { recordOrder, logActivity } = useActivityStore.getState();
    recordOrder(totalPrice);
    logActivity("Placed an order for " + formatPrice(totalPrice), "shop");

    clearCart();
    setIsCheckoutOpen(false);
    showToast("Order placed! (demo, nothing was charged)", "success");
  }

  return (
    <div>
      <Link to="/shop">&larr; Back to the shop</Link>
      <h1>Your cart</h1>

      {items.length === 0 && <EmptyMessage text="Your cart is empty." hint="Add something from the Shop." />}

      <ul className="list-plain">
        {items.map((item) => (
          <CartItem key={item.id} item={item} onChangeQuantity={changeQuantity} onRemove={removeItem} />
        ))}
      </ul>

      {items.length > 0 && (
        <div className="card">
          <p>
            Items: <strong>{totalItems}</strong> &middot; Total: <strong>{formatPrice(totalPrice)}</strong>
          </p>
          <div className="row">
            <button type="button" className="btn btn--primary" onClick={() => setIsCheckoutOpen(true)}>
              Checkout
            </button>
            <button type="button" className="btn btn--danger" onClick={clearCart}>
              Empty cart
            </button>
          </div>
        </div>
      )}

      <Modal title="Confirm your order" isOpen={isCheckoutOpen} onClose={() => setIsCheckoutOpen(false)}>
        <p>
          Order {totalItems} item(s) for <strong>{formatPrice(totalPrice)}</strong>?
        </p>
        <div className="row">
          <button type="button" className="btn btn--primary" onClick={placeOrder}>
            Place order
          </button>
          <button type="button" className="btn" onClick={() => setIsCheckoutOpen(false)}>
            Keep shopping
          </button>
        </div>
      </Modal>
    </div>
  );
}
