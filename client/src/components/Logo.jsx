function Logo({ className = 'h-9 w-9' }) {
  return (
    <img
      src="/logo-final.png"
      alt=""
      aria-hidden="true"
      className={`${className} shrink-0 object-contain`}
    />
  )
}

export default Logo
