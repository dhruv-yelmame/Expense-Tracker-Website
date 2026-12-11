const ToastContext = createContext({
  success: () => {},
  error: () => {},
});

function useToast() {
  return useContext(ToastContext);
}

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const push = useCallback((message, variant = "success") => {
    const id = uid();
    setToasts((prev) => [...prev, { id, message, variant }]);
  }, []);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      success: (msg) => push(msg, "success"),
      error: (msg) => push(msg, "danger"),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer
        position="bottom-end"
        className="p-3 position-fixed"
        style={{ zIndex: 1080 }}
      >
        {toasts.map((t) => (
          <Toast
            key={t.id}
            bg={t.variant}
            onClose={() => dismiss(t.id)}
            delay={3200}
            autohide
          >
            <Toast.Header closeButton>
              <strong className="me-auto">
                {t.variant === "danger" ? "Error" : "Success"}
              </strong>
            </Toast.Header>
            <Toast.Body className="text-white">{t.message}</Toast.Body>
          </Toast>
        ))}
      </ToastContainer>
    </ToastContext.Provider>
  );
}
