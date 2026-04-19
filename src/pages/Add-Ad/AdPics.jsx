import React, {
  useState,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from "react";
import { useTranslation } from "react-i18next";
import { FiTrash2, FiUpload } from "react-icons/fi";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../../slices/AppLanguage";

const AdPics = forwardRef(
  ({ onNext, product, savedPics, onDeleteGalleryImage }, ref) => {
    const { t } = useTranslation();
    const [mainImage, setMainImage] = useState(null);
    const [gallery, setGallery] = useState([]);
    const dispatch = useDispatch();

    const { items: languageItems } = useSelector((state) => state.AppLanguage);
    const translate = languageItems?.file_name;

    useEffect(() => {
      dispatch(getLanguageFiles());
    }, [dispatch]);

    useEffect(() => {
      if (savedPics?.mainImage) {
        setMainImage(savedPics.mainImage);
      } else if (product?.image) {
        setMainImage({ id: "main", url: product.image, file: null });
      }

      if (savedPics?.gallery?.length) {
        setGallery(savedPics.gallery);
      } else if (product?.gallery_images?.length) {
        setGallery(
          product.gallery_images.map((img) => ({
            id: img.id,
            url: img.image,
            file: null,
          })),
        );
      }
    }, [product, savedPics]);

    const validateImage = (file) => {
      const validTypes = ["image/jpeg", "image/jpg", "image/png"];
      if (!validTypes.includes(file.type)) {
        toast.error("aaa");
        return false;
      }
      return true;
    };

    const handleMainImageChange = (e) => {
      const file = e.target.files[0];
      if (file && validateImage(file)) {
        setMainImage({ id: null, file, url: null });
      }
    };

    const handleAdImagesChange = (e) => {
      const files = Array.from(e.target.files);
      const mappedFiles = files.filter(validateImage).map((file) => ({
        file,
        preview: URL.createObjectURL(file),
      }));
      setGallery((prev) => [...prev, ...mappedFiles]);
    };

    const handleDeleteAdImage = (index) => {
      const imgToDelete = gallery[index];

      if (imgToDelete?.id) {
        onDeleteGalleryImage?.(imgToDelete.id);
      }

      setGallery((prev) => prev.filter((_, i) => i !== index));
    };

    const handleNextClick = () => {
      if (!mainImage && gallery.length === 0) {
        toast.error(translate?.selectValidImage);
        return;
      }

      const payload = {
        mainImage,
        gallery: gallery.map((img) => ({
          id: img.id || null,
          file: img.file || null,
          url: img.url || img.preview || null,
        })),
      };

      onNext(payload);
    };

    useImperativeHandle(ref, () => ({
      submitImages: handleNextClick,
    }));

    const previewImage = (imgObj) => {
      if (imgObj.file) return URL.createObjectURL(imgObj.file);
      return imgObj.url || imgObj.preview;
    };

    return (
      <div className="grid grid-cols-12 gap-5 ">
        <div className="col-span-12 md:col-span-6">
          <label className="text-sm font-medium text-gray-700 mb-[12px] block">
            {translate?.uploadMainPicture}
          </label>
          <label className="cursor-pointer bg-gray-100 p-10 flex items-center justify-center rounded-md border border-dashed border-gray-300 hover:bg-gray-200 transition">
            <div className="flex flex-col items-center space-y-2">
              <FiUpload size={24} />
              <span className="text-sm">{translate?.upload}</span>
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleMainImageChange}
              className="hidden"
            />
          </label>

          {mainImage && (
            <div className="relative mt-4 w-full h-60 border border-gray-300 rounded-md overflow-hidden">
              <SecureImage
                src={previewImage(mainImage)}
                alt="main-preview"
                className="object-contain w-full h-full "
              />
              <FiTrash2
                size={30}
                className="absolute top-2 right-2 text-red-500 cursor-pointer text-custom18 bg-white rounded-full p-1 shadow-md"
                onClick={() => setMainImage(null)}
              />
            </div>
          )}
        </div>

        <div className="col-span-12 md:col-span-6">
          <label className="text-sm font-medium text-gray-700 mb-[12px] block">
            {translate?.moreImages}
          </label>
          <label className="cursor-pointer bg-gray-100 p-10 flex items-center justify-center rounded-md border border-dashed border-gray-300 hover:bg-gray-200 transition">
            <div className="flex flex-col items-center space-y-2">
              <FiUpload size={24} />
              <span className="text-sm">{translate?.upload}</span>
            </div>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleAdImagesChange}
              className="hidden"
            />
          </label>

          <div className="mt-4 grid grid-cols-4 gap-4">
            {gallery.map((imgObj, index) => (
              <div
                key={index}
                className="relative w-full h-20 rounded-md overflow-hidden border border-gray-300 "
              >
                <SecureImage
                  src={previewImage(imgObj)}
                  alt={`preview-${index}`}
                  className="object-contain w-full h-full"
                />
                <FiTrash2
                  className="absolute top-1 right-1 text-red-500 cursor-pointer bg-white rounded-full p-1 shadow-md"
                  onClick={() => handleDeleteAdImage(index)}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="col-span-12">
          <button
            type="button"
            onClick={handleNextClick}
            className="bg-primary float-left text-white text-custom14 font-semibold py-2 px-6 rounded-lg hover:bg-primary/80 transition"
          >
            {translate?.next}
          </button>
        </div>
      </div>
    );
  },
);

export default AdPics;
