import Swal from 'sweetalert2'

const DEFAULT_CUSTOM_CLASS = {
  container: 'kohi-swal-container',
  popup: 'kohi-swal-popup',
  title: 'kohi-swal-title',
  htmlContainer: 'kohi-swal-html',
  confirmButton: 'kohi-swal-confirm',
  cancelButton: 'kohi-swal-cancel',
  actions: 'kohi-swal-actions'
}

const getBaseConfig = () => ({
  background: '#241E19',
  color: '#F5E6D3',
  confirmButtonColor: '#E8944A',
  cancelButtonColor: '#1A1512',
  backdrop: 'rgba(10, 8, 6, 0.88)',
  customClass: DEFAULT_CUSTOM_CLASS,
  reverseButtons: true,
  buttonsStyling: true,
})

export const webAlert = {
  confirm: async ({
    title = 'Konfirmasi Aksi',
    text = 'Apakah Anda yakin ingin melanjutkan?',
    confirmText = 'Ya, Lanjutkan',
    cancelText = 'Batal',
    isDanger = false,
    icon = 'warning'
  } = {}) => {
    const config = getBaseConfig()
    
    const result = await Swal.fire({
      ...config,
      title,
      text,
      icon,
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
      confirmButtonColor: isDanger ? '#D65656' : '#E8944A',
      cancelButtonColor: '#1A1512',
    })

    return result.isConfirmed
  },

  success: (title = 'Berhasil!', text = '', { timer = 1800, showConfirmButton = false } = {}) => {
    const config = getBaseConfig()
    return Swal.fire({
      ...config,
      icon: 'success',
      title,
      text,
      timer: showConfirmButton ? undefined : timer,
      showConfirmButton,
      confirmButtonText: 'Selesai',
      confirmButtonColor: '#6FAE73'
    })
  },

  error: (title = 'Terjadi Kesalahan', text = '', { confirmText = 'Tutup' } = {}) => {
    const config = getBaseConfig()
    return Swal.fire({
      ...config,
      icon: 'error',
      title,
      text,
      confirmButtonText: confirmText,
      confirmButtonColor: '#D65656'
    })
  },

  warning: (title = 'Perhatian', text = '', { confirmText = 'Mengerti' } = {}) => {
    const config = getBaseConfig()
    return Swal.fire({
      ...config,
      icon: 'warning',
      title,
      text,
      confirmButtonText: confirmText,
      confirmButtonColor: '#E8944A'
    })
  },

  info: (title = 'Informasi', text = '', { confirmText = 'OK' } = {}) => {
    const config = getBaseConfig()
    return Swal.fire({
      ...config,
      icon: 'info',
      title,
      text,
      confirmButtonText: confirmText,
      confirmButtonColor: '#E8944A'
    })
  },

  loading: (title = 'Memproses...', text = 'Mohon tunggu beberapa saat') => {
    const config = getBaseConfig()
    return Swal.fire({
      ...config,
      title,
      text,
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading()
      }
    })
  },

  close: () => {
    Swal.close()
  },

  fire: (options = {}) => {
    const config = getBaseConfig()
    return Swal.fire({
      ...config,
      ...options,
      customClass: {
        ...config.customClass,
        ...(options.customClass || {})
      }
    })
  }
}

export const kohiAlert = webAlert
export default webAlert

