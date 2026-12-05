const SubscriptionTableItem = ({ email, date, mongoId, deleteEmail }) => {
  const emailDate = date ? new Date(date) : null;
  return (
    <tr className="bg-white border-b text-left">
      <th
        scope="row"
        className="px-4 sm:px-6 py-4 font-medium text-gray-900 break-all sm:whitespace-nowrap"
      >
        {email || "No email"}
      </th>
      <td className="px-6 py-4 hidden sm:table-cell whitespace-nowrap">
        {emailDate && !Number.isNaN(emailDate.getTime())
          ? emailDate.toDateString()
          : "N/A"}
      </td>
      <td className="px-4 sm:px-6 py-4">
        <button
          type="button"
          onClick={() => deleteEmail(mongoId)}
          aria-label={`Delete subscriber ${email || ""}`}
          className="px-2.5 py-1 border border-gray-300 text-gray-700 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors"
        >
          Remove
        </button>
      </td>
    </tr>
  );
};

export default SubscriptionTableItem;
