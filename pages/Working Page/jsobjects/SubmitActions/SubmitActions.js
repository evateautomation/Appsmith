export default {
  async submitCustomer() {
    try {
      const sessionId = String(appsmith.store.session_id || "").trim();

      if (!sessionId) {
        showAlert("Session ID missing", "error");
        return;
      }
			const requestor_email = String(appsmith.user.email || "").trim();

      // 1️⃣ Get total count
      const countResp = await Total_record_statemachine_aadhaarpan_upload2.run();
      const totalCount = Number(countResp?.[0]?.count ?? 0);

      // 2️⃣ Fetch file records
      const selResp = await Select_statemachine_aadhaarpan.run();

      // Handle both array and {data: array} response shapes
      const rows = Array.isArray(selResp)
        ? selResp
        : (selResp?.data ?? []);

      const file_information = rows.map(r => ({
        doc_type: (r?.doc_type ?? "").toString(),
        file_type: (r?.file_type ?? "").toString(),
        file_key: (r?.file_key ?? "").toString(),
        file_base64: r?.file_base64 ?? ""
      }));

      // 3️⃣ CRIF table single record
      const crifRow = crif_data_table.tableData?.[0] || {};

      // 4️⃣ Build final payload (ALL root keys as requested)
      const payload = {
        session_id: sessionId,
				requestor_email : requestor_email,
        total_file_count: totalCount,

        pan_no: (crifRow?.pan_no ?? "").toString().trim(),
        aadhaar_no: (crifRow?.aadhaar_no ?? "").toString().trim(),
        name: (crifRow?.name ?? "").toString().trim(),
        dob: (crifRow?.dob ?? "").toString().trim(),
        address: (crifRow?.address ?? "").toString().trim(),
        phone: (crifRow?.phone ?? "").toString().trim(),

        applicant_email: applicant_email.text?.toString().trim() || "",
        applicant_current_address: applicant_current_address_inp.text?.toString().trim() || "",
        send_photo_link: !!send_photo_link.isSwitchedOn,
				send_aa_link: !!send_aa_link.isSwitchedOn,

        file_information // always an array (even if empty)
      };

      // Optional debug
      console.log("Payload being sent:", payload);

      // 5️⃣ Send to webhook
      const response = await POST_initiate_request_with_pho.run({
        body: payload
      });

      showAlert("Request initiated successfully", "success");
      return response;

    } catch (error) {
      console.log("submitCustomer error:", error);
      showAlert(`Submit failed: ${error?.message || error}`, "error");
      throw error;
    }
  }
};