import React, { useEffect, useState } from "react";
import Icon from "../../assets/images/icon.png";
import { GrAttachment } from "react-icons/gr";
import { BiCamera, BiPaperPlane } from "react-icons/bi";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axiosApp from "../../utils/AxiosConfig";
import LoadingCard from "../../components/LoadingCard";
import { useTranslation } from "react-i18next";
import { getLanguageFiles } from "../../slices/AppLanguage";
import NotDataFound from "../../components/NoDataFound";
import MainBreadcrumb from "../../components/MainBreadcrumb";

export default function WasataOrderDetails() {
  const { id } = useParams();
  const [selectedImage, setSelectedImage] = useState(null);
  const [messages, setMessages] = useState([]);
  const [order, setOrder] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const token = useSelector((state) => state.auth.token);
  const user = useSelector((state) => state.auth.user);
  const { items } = useSelector((state) => state.AppLanguage);
  const dispatch = useDispatch();
  const translate = items?.file_name;
  const { t } = useTranslation();

  const getStatusClass = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 px-2 py-1 rounded";
      case "accepted":
        return "bg-blue-100 text-blue-800 px-2 py-1 rounded";
      case "partial complete":
        return "bg-purple-100 text-purple-800 px-2 py-1 rounded";
      case "multiple complete":
        return "bg-indigo-100 text-indigo-800 px-2 py-1 rounded";
      case "completed":
        return "bg-green-100 text-green-800 px-2 py-1 rounded";
      case "return":
        return "bg-orange-100 text-orange-800 px-2 py-1 rounded";
      case "canceled":
        return "bg-red-100 text-red-800 px-2 py-1 rounded";
      default:
        return "bg-gray-100 text-gray-800 px-2 py-1 rounded";
    }
  };

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const fetchMessages = async () => {
    try {
      const res = await axiosApp.get(`chatMessages/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = res.data.data;
      setMessages(data.messages.data || []);
      setOrder(data.data);
    } catch (err) {
      console.error("خطأ في جلب الرسائل:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [id, token]);

  const sendMessage = async () => {
    if (!newMessage.trim() && !file) return;
    setSending(true);
    try {
      const formData = new FormData();
      formData.append("chat_room_id", id);
      formData.append("message", newMessage);
      if (file) formData.append("file", file);

      await axiosApp.post("sendChatMessage", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setNewMessage("");
      setFile(null);
      await fetchMessages();
    } catch (err) {
      console.error("خطأ في الإرسال:", err);
    } finally {
      setSending(false);
    }
  };

  if (loading) return <LoadingCard />;

  return (
    <>
      <MainBreadcrumb />
      <div className="container mx-auto p-4">
        {/* Order Header */}
        {order && (
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <img
                src={Icon}
                alt=""
                className="w-10 h-10 object-cover rounded"
              />
              <h2 className="text-custom12 font-semibold">
                {t("wasataRequest")} {order.order_number}
              </h2>
            </div>
            <span className={getStatusClass(order.status)}>
              {items.code === "ar" ? order.translate_status : order.status}
            </span>
          </div>
        )}

        {/* Messages */}
        <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto mb-4">
          {messages.length > 0 ? (
            messages.map((msg) => {
              const isMine =
                msg.user_id === user.id || msg.sender_id === user.id;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`p-3 rounded-lg max-w-xs break-words ${
                      isMine
                        ? "bg-primary text-white text-custom14"
                        : "bg-gray-100 text-black text-custom14"
                    }`}
                  >
                    <div dangerouslySetInnerHTML={{ __html: msg.message }} />

                    {msg.file && (
                      <div className="mt-2">
                        {msg.file.toLowerCase().endsWith(".pdf") ? (
                          <a
                            href={msg.file}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 bg-gray-200 px-2 py-1 rounded text-sm"
                          >
                            <img
                              src="https://cdn-icons-png.flaticon.com/512/337/337946.png"
                              alt="PDF"
                              className="w-5 h-5"
                            />
                            <span>عرض الملف</span>
                          </a>
                        ) : (
                          <img
                            src={msg.file}
                            alt="attachment"
                            className="max-w-[200px] rounded cursor-pointer mt-2"
                            onClick={() => setSelectedImage(msg.file)}
                          />
                        )}
                      </div>
                    )}

                    <div className="flex justify-between text-xs mt-1 text-gray-500">
                      <div
                        className={`flex justify-between text-xs mt-1 text-gray-500 ${
                          isMine ? "flex-row-reverse" : "flex-row"
                        }`}
                      >
                        <span
                          className={
                            isMine ? "text-white text-custom10" : "text-left"
                          }
                        >
                          {msg.sender?.name || t("unknownSender")}
                        </span>
                        <span
                          className={
                            isMine
                              ? "text-white text-custom10 mx-1"
                              : "text-left"
                          }
                        >
                          {msg.created_at
                            ? new Date(msg.created_at).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : ""}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <NotDataFound />
          )}
        </div>

        {/* Send Message Box */}
        <div className="flex gap-2 items-center">
          <input
            type="text"
            placeholder={translate?.enterMessage}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <label className="p-2 cursor-pointer text-gray-600 border border-gray-300 rounded">
            <GrAttachment />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setFile(e.target.files[0])}
            />
          </label>
          <button
            onClick={sendMessage}
            disabled={sending}
            className="p-3 bg-primary text-white rounded disabled:opacity-50"
          >
            {sending ? <LoadingCard /> : <BiPaperPlane />}
          </button>
        </div>

        {/* File Preview */}
        {file && (
          <div className="mt-2 relative inline-block">
            <img
              src={URL.createObjectURL(file)}
              alt="preview"
              className="max-w-[150px] rounded"
            />
            <button
              onClick={() => setFile(null)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
            >
              ✕
            </button>
          </div>
        )}

        {/* Selected Image Modal */}
        {selectedImage && (
          <div
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 cursor-zoom-out"
          >
            <img
              src={selectedImage}
              alt="preview"
              className="max-w-[90%] max-h-[90%] rounded-lg shadow-lg"
            />
          </div>
        )}
      </div>
    </>
  );
}
