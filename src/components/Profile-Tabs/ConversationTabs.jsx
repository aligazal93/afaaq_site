import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import axiosApp from "../../utils/AxiosConfig";
import toast from "react-hot-toast";

import Logo from "../../assets/images/logo-icon.png";
import LoadingCard from "../LoadingCard";
import NotDataFound from "../NoDataFound";

// 🧠 Icons
import { BiGift } from "react-icons/bi";
import { TbUserCancel } from "react-icons/tb";
import { BsFillCheckCircleFill } from "react-icons/bs";
import { FaEllipsisVertical } from "react-icons/fa6";
import { FaTimes } from "react-icons/fa";

export default function ConversationTabs() {
  const { t } = useTranslation();
  const { token } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  // 🌟 States
  const [activeTab, setActiveTab] = useState("buyer");
  const [chatList, setChatList] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [tips, setTips] = useState([]);
  // ⏱️ Loading States
  const [loading, setLoading] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingTips, setLoadingTips] = useState(false);
  const [loadingBlocked, setLoadingBlocked] = useState(false);

  // 🧭 Others
  const [openUserMenu, setOpenUserMenu] = useState(false);
  const [openChatMenu, setOpenChatMenu] = useState(false);
  const [isOfferMode, setIsOfferMode] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [offerAmount, setOfferAmount] = useState("");
  const [sending, setSending] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);

  const userMenuRef = useRef(null);
  const chatMenuRef = useRef(null);
  const location = useLocation();
  const navigateData = location.state;
  const dispatch = useDispatch();

  // 🧱 Close dropdown when click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setOpenUserMenu(false);
      }
      if (chatMenuRef.current && !chatMenuRef.current.contains(event.target)) {
        setOpenChatMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const sendOffer = async () => {
    if (!offerAmount.trim() || !selectedChat) return;

    setSending(true);

    try {
      const response = await axiosApp.post(
        "item-offer",
        {
          item_id: selectedChat.item?.id,
          amount: offerAmount,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const { error, message } = response.data;

      if (error) {
        toast.error(message || "تعذر إرسال العرض");
        return;
      }

      toast.success("تم إرسال العرض بنجاح ✅");

      // بدل ما تعمل reload للصفحة، حدث الحالة فقط
      setSelectedChat((prev) => ({ ...prev, amount: offerAmount }));
      setOfferAmount("");
      await fetchMessages(selectedChat.id);
    } catch (err) {
      console.error(err);
      toast.error("حدث خطأ أثناء إرسال العرض");
    } finally {
      setSending(false);
    }
  };

  const fetchBlockedUsers = async () => {
    setLoadingBlocked(true);
    try {
      const { data } = await axiosApp.get("blocked-users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!data.error) setBlockedUsers(data.data || []);
      else toast.error(data.message);
    } catch {
      toast.error("حدث خطأ أثناء الاتصال بالخادم");
    } finally {
      setLoadingBlocked(false);
    }
  };

  const handleBlockUser = async () => {
    try {
      const id =
        activeTab === "buyer"
          ? selectedChat.seller?.id
          : selectedChat.buyer?.id;

      const { data } = await axiosApp.post(
        "block-user",
        { blocked_user_id: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!data.error) {
        toast.success(data.message);
        setSelectedChat((prev) => ({ ...prev, user_blocked: true }));
      } else toast.error(data.message);
    } catch {
      toast.error("حدث خطأ أثناء تنفيذ العملية");
    } finally {
      setOpenChatMenu(false);
    }
  };

  const handleUnblockUser = async () => {
    try {
      const id =
        activeTab === "buyer"
          ? selectedChat.seller?.id
          : selectedChat.buyer?.id;

      const { data } = await axiosApp.post(
        "unblock-user",
        { blocked_user_id: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!data.error) {
        toast.success(data.message);
        setSelectedChat((prev) => ({ ...prev, user_blocked: false }));
      } else toast.error(data.message);
    } catch {
      toast.error("حدث خطأ أثناء تنفيذ العملية");
    }
  };

  const fetchTips = async () => {
    setLoadingTips(true);
    try {
      const { data } = await axiosApp.get("tips", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!data.error) setTips(data.data || []);
      else toast.error(data.message);
    } catch {
      toast.error("حدث خطأ أثناء جلب النصائح");
    } finally {
      setLoadingTips(false);
    }
  };

  const fetchChats = async (type) => {
    setLoading(true);
    try {
      const { data } = await axiosApp.get("chat-list", {
        params: { type },
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!data.error) {
        const list = data.data.data || [];
        setChatList(list);
        if (
          (navigateData?.offerId || navigateData?.productId) &&
          type === "buyer"
        ) {
          const found = list.find(
            (chat) =>
              chat.id === navigateData.offerId ||
              chat.item?.id === navigateData.productId
          );
          if (found) setSelectedChat(found);
        }
      } else toast.error(data.message);
    } catch {
      toast.error("حدث خطأ أثناء جلب المحادثات");
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (id, showLoading = false) => {
    if (showLoading) setLoadingMessages(true);
    try {
      const { data } = await axiosApp.get("chat-messages", {
        params: { item_offer_id: id },
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!data.error) setMessages(data.data.data || []);
    } catch {
      toast.error("حدث خطأ أثناء جلب الرسائل");
    } finally {
      if (showLoading) setLoadingMessages(false);
    }
  };

  useEffect(() => {
    if (!selectedChat) return;
    fetchMessages(selectedChat.id);
    const interval = setInterval(() => fetchMessages(selectedChat.id), 5000);
    return () => clearInterval(interval);
  }, [selectedChat]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedChat) return;
    setSending(true);
    try {
      let response;
      if (isOfferMode) {
        response = await axiosApp.post(
          "item-offer",
          { item_id: selectedChat?.item?.id, amount: newMessage },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!response.data.error) {
          toast.success("تم إرسال العرض بنجاح ✅");
          fetchMessages(selectedChat.id);
        } else toast.error(response.data.message);
      } else {
        response = await axiosApp.post(
          "send-message",
          { item_offer_id: selectedChat?.id, message: newMessage },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!response.data.error) fetchMessages(selectedChat.id);
        else toast.error(response.data.message);
      }

      setNewMessage("");
      setIsOfferMode(false);
    } catch {
      toast.error("حدث خطأ أثناء الإرسال");
    } finally {
      setSending(false);
    }
  };

  const AddReview = async (e) => {
    e.preventDefault();
    if (rating === 0) return toast.error("من فضلك اختر التقييم أولاً");

    const reviewText = e.target.review.value.trim();
    if (!reviewText) return toast.error(translate?.provideReview);

    const dataToSend = {
      review: reviewText,
      ratings: rating,
      item_id: selectedChat?.item?.id,
    };

    try {
      const { data } = await axiosApp.post("add-item-review", dataToSend, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!data.error) {
        toast.success(data.message);
        e.target.reset();
        setRating(0);
      } else toast.error(data.message);
    } catch (err) {
      console.error("❌ خطأ أثناء الإرسال:", err);
      toast.error("حدث خطأ أثناء إرسال التقييم");
    }
  };

  useEffect(() => {
    fetchChats(activeTab);
    setSelectedChat(null);
  }, [activeTab]);

  useEffect(() => {
    if (navigateData?.productId || navigateData?.offerId) {
      setShowModal(true);
    }
  }, [navigateData]);

  const fetchTipsData = async () => {
    try {
      setLoadingTips(true);

      const { data } = await axiosApp.get("tips", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!data.error) {
        setTips(data.data || []);
        setShowModal(true);
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("حدث خطأ أثناء الاتصال بالخادم");
    } finally {
      setLoadingTips(false);
    }
  };

  useEffect(() => {
    fetchTipsData();
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-white rounded-xl shadow p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-[700] text-secondary text-custom14">
              {translate?.chat}
            </h2>

            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setOpenUserMenu((p) => !p)}
                className="p-2 rounded-full hover:bg-gray-100"
              >
                <TbUserCancel />
              </button>

              {openUserMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white shadow rounded-lg p-3 z-50">
                  {loadingBlocked ? (
                    <p className="text-sm">{translate?.loading}</p>
                  ) : blockedUsers.length > 0 ? (
                    blockedUsers.map((user) => (
                      <div
                        key={user.id}
                        className="flex justify-between text-sm py-1"
                      >
                        <span>{user.name}</span>
                        <button className="text-red-600">
                          {translate?.unblock}
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-custom12 text-center">
                      {translate?.nousers}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("buyer")}
              className={`flex-1 py-2 rounded-lg text-custom12 ${
                activeTab === "buyer" ? "bg-primary text-white" : "bg-gray-100"
              }`}
            >
              {translate?.buying}
            </button>

            <button
              onClick={() => setActiveTab("seller")}
              className={`flex-1 py-2 rounded-lg text-custom12 ${
                activeTab === "seller" ? "bg-primary text-white" : "bg-gray-100"
              }`}
            >
              {translate?.selling}
            </button>
          </div>
        </div>

        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          {loading && <LoadingCard />}
          {!loading &&
            chatList.map((chat) => (
              <div
                key={chat.id}
                onClick={() => setSelectedChat(chat)}
                className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer border ${
                  selectedChat?.id === chat.id
                    ? "bg-blue-50 border-blue-300"
                    : "bg-white"
                }`}
              >
                <div className="w-12 h-12 rounded-full overflow-hidden">
                  <SecureImage src={chat.item?.image || Logo} alt="" />
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold text-sm flex justify-between">
                    {activeTab === "buyer"
                      ? chat.seller?.name
                      : chat.buyer?.name}
                    <span className="text-xs text-gray-600">
                      {chat.created_at
                        ? new Date(chat.created_at).toLocaleDateString()
                        : ""}
                    </span>
                  </h3>
                  <p className="text-xs text-gray-500">{chat.item?.name}</p>
                </div>
              </div>
            ))}
        </div>
      </div>

      <div className="lg:col-span-9 bg-white rounded-xl shadow flex flex-col">
        {selectedChat ? (
          <>
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full overflow-hidden">
                  <SecureImage
                    src={
                      selectedChat.seller.profile ||
                      selectedChat.buyer.profile ||
                      Logo
                    }
                  />
                </div>

                <div>
                  <Link className="font-[700] text-primary">
                    {activeTab === "buyer"
                      ? selectedChat.seller?.name
                      : selectedChat.buyer?.name}
                  </Link>
                  <p className="text-custom12 text-gray-500">
                    {selectedChat.item?.name}
                  </p>
                </div>
              </div>

              <div className="relative" ref={chatMenuRef}>
                <FaEllipsisVertical
                  className="cursor-pointer"
                  onClick={() => setOpenChatMenu((p) => !p)}
                />

                {openChatMenu && (
                  <div className="absolute right-[-50px] text-center w-[120px] mt-2 bg-white shadow rounded p-2 z-50">
                    {selectedChat?.user_blocked ? (
                      <button
                        className="text-green-600"
                        onClick={handleUnblockUser}
                      >
                        {translate?.unblock}
                      </button>
                    ) : (
                      <button
                        className="text-red-600 font-[700] text-custom14"
                        onClick={handleBlockUser}
                      >
                        {translate?.block}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 p-4 space-y-3 overflow-y-auto">
              {loadingMessages && <LoadingCard />}
              {messages.map((msg) => {
                const isMe =
                  msg.sender_id ===
                  (activeTab === "buyer"
                    ? selectedChat.buyer_id
                    : selectedChat.seller_id);

                return (
                  <div
                    key={msg.id}
                    className={`max-w-xs px-4 py-2 rounded-lg text-custom12 ${
                      isMe ? "bg-primary text-white ml-auto" : "bg-gray-100"
                    }`}
                  >
                    {msg.message}
                    <div className="text-[10px] mt-1 opacity-70">
                      {new Date(msg.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {!selectedChat?.user_blocked && (
              <div className="p-4 border-t space-y-3">
                {!selectedChat?.amount && (
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder={translate?.typeOfferPrice}
                      value={offerAmount}
                      onChange={(e) => setOfferAmount(e.target.value)}
                      className="flex-1 border rounded px-3 py-2 text-custom12"
                    />
                    <button
                      onClick={sendOffer}
                      disabled={sending}
                      className="bg-green-600 text-white px-4 rounded"
                    >
                      {sending ? t("sending") : translate?.sendOffer}
                    </button>
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder={translate?.typeMessageHere}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="flex-1 border rounded text-custom12 px-3 py-2"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={sending}
                    className="bg-primary text-custom14 text-white px-4 rounded"
                  >
                    {sending ? translate?.submit : translate?.submit}
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-600">
            {translate?.noChatFound}
          </div>
        )}
      </div>
      {showModal && (
        <>
          {/* overlay opacity layer */}
          <div
            className={`fixed inset-0 bg-[#000] z-[99999999] transition-opacity duration-300 ${
              showModal ? "opacity-60 visible" : "opacity-0 invisible"
            }`}
            onClick={() => setShowModal(false)}
          />

          {/* modal container */}
          <div
            className="fixed inset-0 bg-black/70 flex justify-center items-center z-[999999999]"
            onClick={() => setShowModal(false)}
          >
            {/* modal content */}
            <div
              className="bg-white w-[90%] max-w-lg rounded-2xl shadow-xl p-6 relative z-[999999] max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-lg font-bold mb-4">
                {translate?.safetyTips || "نصائح الأمان"}
              </h2>

              {/* tips */}
              {loadingTips ? (
                <div className="text-center py-4">جاري التحميل...</div>
              ) : (
                <div className="space-y-3">
                  {tips.map((tip) => (
                    <div
                      key={tip.id}
                      className="p-3 text-custom14 text-gray-700 border-b last:border-b-0"
                    >
                      {tip.description}
                    </div>
                  ))}
                </div>
              )}

              {/* button */}
              <button
                onClick={() => setShowModal(false)}
                className="w-full mt-5 bg-primary text-white py-2 rounded-lg hover:opacity-90 transition"
              >
                {translate?.proceed || "متابعة"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
