import './Footer.css'

function Footer() {
  return (
    <footer className="page-footer">
      <span>© {new Date().getFullYear()} Glamora Beauty</span>
      <span>Made for beauty, with care <span className="footer-heart">♥</span></span>
    </footer>
  )
}

export default Footer
