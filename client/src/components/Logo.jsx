function Logo({ className = 'h-9 w-9' }) {
  return (
    <img
      src="/logo.jpg"
      alt=""
      aria-hidden="true"
      className={`${className} shrink-0 rounded-xl object-cover shadow-sm`}
    />
  )
}

export default Logo
