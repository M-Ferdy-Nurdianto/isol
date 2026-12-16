import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { kohiToast } from '../components/ui/KohiToast'
import { useFlyToCart } from './FlyToCartContext'

const MerchCartContext = createContext(null)

export const MerchCartProvider = ({ children }) => {
  const { triggerFly } = useFlyToCart()

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('ks_merch_cart')
      return saved ? JSON.parse(saved) : []
    } catch (e) {
      console.warn('Failed to parse cart from localStorage:', e)
      return []
    }
  })

  const [isCartOpen, setIsCartOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem('ks_merch_cart', JSON.stringify(cart))
    } catch (e) {
      console.warn('Failed to save cart to localStorage:', e)
    }
  }, [cart])

  const addToCart = useCallback((item, size = '', quantity = 1, startPos = null) => {
    if (!item) return

    const normalizedSize = typeof size === 'string' ? size.trim() : ''
    const cartId = normalizedSize ? `${item.id}-${normalizedSize}` : String(item.id)
    const extraSizePrice = normalizedSize && item.size_prices ? (Number(item.size_prices[normalizedSize]) || 0) : 0
    const basePrice = Number(item.harga || 0) + extraSizePrice

    setCart(prev => {
      const existingIdx = prev.findIndex(i => i.cartId === cartId)
      if (existingIdx >= 0) {
        const existing = prev[existingIdx]
        const maxStok = existing.stok !== undefined ? existing.stok : 99
        const newQty = Math.min(maxStok, existing.quantity + quantity)
        
        const updated = [...prev]
        updated[existingIdx] = { ...existing, quantity: newQty }
        return updated
      } else {
        const newItem = {
          cartId,
          merchandise_id: item.id,
          nama: item.nama,
          harga: basePrice,
          size: normalizedSize || null,
          quantity: quantity,
          gambar_url: item.gambar_url || null,
          stok: item.stok !== undefined ? item.stok : 99,
          kategori: item.kategori || 'baju'
        }
        return [...prev, newItem]
      }
    })

    if (startPos && triggerFly) {
      const imgUrl = item.gambar_url ? item.gambar_url : null
      triggerFly(startPos, imgUrl)
    }

    kohiToast.success(`${item.nama} ${normalizedSize ? `(${normalizedSize}) ` : ''}ditambahkan ke keranjang!`)
  }, [triggerFly])

  const updateQuantity = useCallback((cartId, delta) => {
    setCart(prev => {
      const item = prev.find(i => i.cartId === cartId)
      if (!item) return prev

      const newQty = item.quantity + delta
      if (newQty <= 0) {
        kohiToast.info(`${item.nama} dihapus dari keranjang`)
        return prev.filter(i => i.cartId !== cartId)
      }

      const maxStok = item.stok !== undefined ? item.stok : 99
      return prev.map(i => i.cartId === cartId ? { ...i, quantity: Math.min(maxStok, newQty) } : i)
    })
  }, [])

  const removeFromCart = useCallback((cartId) => {
    setCart(prev => {
      const item = prev.find(i => i.cartId === cartId)
      if (item) {
        kohiToast.info(`${item.nama} dihapus dari keranjang`)
      }
      return prev.filter(i => i.cartId !== cartId)
    })
  }, [])

  const clearCart = useCallback(() => {
    setCart([])
  }, [])

  const totalItems = cart.reduce((sum, i) => sum + (Number(i.quantity) || 1), 0)
  const totalPrice = cart.reduce((sum, i) => sum + ((Number(i.harga) || 0) * (Number(i.quantity) || 1)), 0)

  const openCart = useCallback(() => setIsCartOpen(true), [])
  const closeCart = useCallback(() => setIsCartOpen(false), [])

  return (
    <MerchCartContext.Provider
      value={{
        cart,
        isCartOpen,
        openCart,
        closeCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        totalPrice
      }}
    >
      {children}
    </MerchCartContext.Provider>
  )
}

export const useMerchCart = () => {
  const context = useContext(MerchCartContext)
  if (!context) {
    throw new Error('useMerchCart must be used within a MerchCartProvider')
  }
  return context
}

export default MerchCartContext

