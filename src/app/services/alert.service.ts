export async function showAlert(title: string, text: string, icon: 'success' | 'error' | 'warning') {
  // sweetalert2 se carga solo cuando hace falta, fuera del bundle inicial
  const { default: Swal } = await import('sweetalert2');
  Swal.fire({
    title: title,
    text: text,
    icon: icon,
    confirmButtonText: 'OK',
    customClass: {
      popup: 'bg-white rounded-lg shadow-lg p-6',
      title: 'text-2xl font-bold',
      confirmButton: 'bg-blue-700 hover:bg-blue-800 text-white font-bold py-2 px-4 rounded',
    },
  });
}
