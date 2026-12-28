const DbUnavailableMarker = ({ show }: { show: boolean }) => {
  if (!show) return null;

  return <span hidden data-db-unavailable="true" />;
};

export default DbUnavailableMarker;
