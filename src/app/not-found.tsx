
export default function NotFound() {
  return (
    <main
      style={{
        fontFamily: "system-ui",
        display: "grid",
        placeItems: "center",
        minHeight: "100vh",
        margin: 0,
        textAlign: "center",
      }}
    >
      <div>
        <h1>404</h1>
        <p>This page could not be found.</p>
        <a href="/en">kenilbhungani.com</a>
      </div>
    </main>
  );
}
