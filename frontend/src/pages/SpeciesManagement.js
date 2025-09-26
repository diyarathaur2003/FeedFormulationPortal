import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@clerk/clerk-react";
import { getAllSpecies, createSpecies } from "../services/speciesService";
import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { MultiSelect } from "primereact/multiselect";
import { Chip } from "primereact/chip";
import heroImage from "../assets/images/heroImage.png";
import SpeciesImageCarousel from "../components/SpeciesImageCarousel";
import RatingStars from "../components/RatingStars";
import { submitRating } from "../services/ratingsService";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

export default function SpeciesManagement() {
  const { getToken } = useAuth();
  const navigate = useNavigate();
  const [species, setSpecies] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formValues, setFormValues] = useState({
    common_name: "",
    scientific_name: "",
    source: "",
    general_info: "",
  });
  const [files, setFiles] = useState([]);
  const [ratingModal, setRatingModal] = useState({
    open: false,
    speciesId: null,
    rating: 0,
    comment: "",
  });
  const [expandedMap, setExpandedMap] = useState({});
  const [allTags, setAllTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [tagFilter, setTagFilter] = useState("");

  const resetForm = () => {
    setFormValues({
      common_name: "",
      scientific_name: "",
      source: "",
      general_info: "",
    });
    setFiles([]);
  };

  const fetchSpecies = useCallback(async () => {
    try {
      const token = await getToken();
      const params = searchTerm ? { search: searchTerm } : {};
      const response = await getAllSpecies(token, params);
      if (response?.success) {
        const normalized = (response.data || []).map((s) => ({
          ...s,
          imagesArray: s?.images
            ? String(s.images)
                .split(",")
                .map((p) => p.trim())
                .filter(Boolean)
            : [],
        }));
        setSpecies(normalized);
      } else {
        console.log(
          "Failed to fetch species:",
          response?.message || "Unknown error"
        );
      }
    } catch (error) {
      console.error("Error fetching species:", error);
    }
  }, [getToken, searchTerm]);

  useEffect(() => {
    const handle = setTimeout(() => {
      fetchSpecies();
    }, 300);
    return () => clearTimeout(handle);
  }, [fetchSpecies, searchTerm]);

  useEffect(() => {
    (async () => {
      try {
        const token = await getToken();
        const { success, data } = await (
          await import("../services/tagsService")
        ).listTags(token);
        if (success) setAllTags(data || []);
      } catch (e) {
        console.warn("Failed to load tags");
      }
    })();
  }, [getToken]);

  useEffect(() => {
    if (species && species.length >= 0) {
      console.log("Species state updated:", species);
    }
  }, [species]);

  return (
    <div className="p-3">
      <div className="flex justify-content-between align-items-center mb-3 flex-wrap gap-3">
        <h2 className="text-2xl font-semibold m-0">Species</h2>
        <div className="flex align-items-center gap-2">
          <InputText
            placeholder="Search species"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border-round-xl text-sm search-input"
          />
          <Button
            label="Add Species"
            icon="pi pi-plus"
            onClick={() => setIsAddOpen(true)}
          />
        </div>
      </div>

      {(!species || species.length === 0) && (
        <div className="p-4 text-center">
          <i
            className="pi pi-info-circle text-3xl mb-2"
            style={{ color: "var(--primary-color)" }}
          ></i>
          <p>No species found.</p>
        </div>
      )}

      <div className="grid">
        {species &&
          species.map((item) => {
            const title = item.common_name;
            const subtitle = item.scientific_name;
            const description = item.general_info || "";
            const sourceUrl = item.source;

            const headerTemplate = (
              <SpeciesImageCarousel images={item.imagesArray} alt={title} />
            );

            const footerTemplate = (
              <div className="flex justify-content-between align-items-center">
                <div
                  className="flex align-items-center gap-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex align-items-center gap-2">
                    <RatingStars
                      value={Number(item.user_rating) || 0}
                      onSelect={(val) =>
                        setRatingModal({
                          open: true,
                          speciesId: item.id,
                          rating: val,
                          comment: item.user_comment || "",
                        })
                      }
                    />
                    <span
                      className="text-sm"
                      onClick={() =>
                        setRatingModal({
                          open: true,
                          speciesId: item.id,
                          rating: Number(item.user_rating) || 0,
                          comment: item.user_comment || "",
                        })
                      }
                      style={{ cursor: "pointer" }}
                    >
                      {item.user_rating ? "Edit rating" : "Rate"}
                    </span>
                  </div>
                  <div className="text-sm" style={{ color: "#666" }}>
                    Avg:{" "}
                    {item?.avg_rating
                      ? Number(item.avg_rating).toFixed(1)
                      : "N/A"}{" "}
                    ({item?.count_rating || 0})
                  </div>
                </div>
                <div onClick={(e) => e.stopPropagation()}>
                  {sourceUrl ? (
                    <a href={sourceUrl} target="_blank" rel="noreferrer">
                      <Button
                        label="Source"
                        icon="pi pi-external-link"
                        className="p-button-text"
                      />
                    </a>
                  ) : (
                    <Button
                      label="No source"
                      className="p-button-text"
                      disabled
                    />
                  )}
                </div>
              </div>
            );

            const maxLen = 160;
            const isLong = description.length > maxLen;
            const isExpanded = !!expandedMap[item.id];
            const truncated = isLong
              ? description.slice(0, maxLen) + "…"
              : description;

            const handleCardClick = (e) => {
              if (
                (e?.target?.closest &&
                  e.target.closest("a,button,input,textarea,select")) ||
                (e?.target?.closest && e.target.closest(".rating-interactive"))
              ) {
                return;
              }
              navigate("/add-ingredient");
            };

            const handleCardKeyDown = (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                navigate("/add-ingredient");
              }
            };

            return (
              <div className="col-12 md:col-6 lg:col-4" key={item.id}>
                <Card
                  header={headerTemplate}
                  footer={footerTemplate}
                  className="h-full"
                  style={{ cursor: "pointer" }}
                  onClick={handleCardClick}
                  tabIndex={0}
                  onKeyDown={handleCardKeyDown}
                >
                  <div className="mb-2">
                    <h3
                      className="text-xl font-semibold m-0"
                      style={{
                        overflowWrap: "anywhere",
                        wordBreak: "break-word",
                      }}
                    >
                      {title}
                    </h3>
                    <p
                      className="m-0 text-gray-600 italic"
                      style={{
                        overflowWrap: "anywhere",
                        wordBreak: "break-word",
                      }}
                    >
                      {subtitle}
                    </p>
                  </div>
                  <p
                    className="line-height-3 m-0"
                    style={{
                      overflowWrap: "anywhere",
                      wordBreak: "break-word",
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {isExpanded ? description : truncated}
                  </p>
                  {isLong && (
                    <div className="mt-2">
                      <Button
                        label={isExpanded ? "Hide" : "Show more"}
                        className="p-button-text p-button-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedMap((prev) => ({
                            ...prev,
                            [item.id]: !isExpanded,
                          }));
                        }}
                      />
                    </div>
                  )}

                  {item.tags && item.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {item.tags.map((tag) => (
                        <Chip
                          key={tag.id}
                          label={tag.name}
                          className="text-xs"
                          style={{ fontSize: "0.75rem", height: "1.5rem" }}
                        />
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            );
          })}
      </div>

      <Dialog
        header="Add New Species"
        visible={isAddOpen}
        style={{ width: "600px" }}
        modal
        onHide={() => setIsAddOpen(false)}
      >
        <div className="p-fluid grid formgrid">
          <div className="field col-12 md:col-6">
            <label htmlFor="common_name" className="block mb-2">
              Common Name*
            </label>
            <InputText
              id="common_name"
              value={formValues.common_name}
              onChange={(e) =>
                setFormValues((v) => ({ ...v, common_name: e.target.value }))
              }
            />
          </div>
          <div className="field col-12 md:col-6">
            <label htmlFor="scientific_name" className="block mb-2">
              Scientific Name*
            </label>
            <InputText
              id="scientific_name"
              value={formValues.scientific_name}
              onChange={(e) =>
                setFormValues((v) => ({
                  ...v,
                  scientific_name: e.target.value,
                }))
              }
            />
          </div>
          <div className="field col-12">
            <label htmlFor="source" className="block mb-2">
              Source (URL)
            </label>
            <InputText
              id="source"
              value={formValues.source}
              onChange={(e) =>
                setFormValues((v) => ({ ...v, source: e.target.value }))
              }
            />
          </div>
          <div className="field col-12">
            <label htmlFor="general_info" className="block mb-2">
              General Info
            </label>
            <InputTextarea
              id="general_info"
              rows={5}
              value={formValues.general_info}
              onChange={(e) =>
                setFormValues((v) => ({ ...v, general_info: e.target.value }))
              }
            />
          </div>
          <div className="field col-12">
            <label className="block mb-2">Tags (optional)</label>
            {(() => {
              const filterLC = tagFilter.toLowerCase();
              const filtered = allTags.filter((t) =>
                t.name.toLowerCase().includes(filterLC)
              );
              const options = filtered.map((t) => ({
                label: t.name,
                value: t.id,
              }));
              return (
                <MultiSelect
                  value={selectedTags}
                  options={options}
                  onChange={(e) => setSelectedTags(e.value)}
                  placeholder="Select tags"
                  display="chip"
                  className="w-full"
                  panelHeaderTemplate={() => (
                    <div className="p-2">
                      <InputText
                        className="w-full"
                        value={tagFilter}
                        onChange={(e) => setTagFilter(e.target.value)}
                        placeholder="Search tags"
                        autoFocus
                      />
                    </div>
                  )}
                  panelFooterTemplate={() => {
                    if (filtered.length > 0) return null;
                    const trimmed = tagFilter.trim();
                    if (!trimmed) return null;
                    return (
                      <div className="p-3">
                        <Button
                          type="button"
                          label={`Create "${trimmed}"`}
                          icon="pi pi-plus"
                          className="p-button-sm w-full"
                          onClick={async () => {
                            try {
                              const token = await getToken();
                              const { success, data } = await (
                                await import("../services/tagsService")
                              ).createTag(token, trimmed);
                              if (success && data) {
                                const newTag = { id: data.id, name: data.name };
                                setAllTags((prev) => {
                                  const exists = prev.some(
                                    (t) => t.id === newTag.id
                                  );
                                  return exists
                                    ? prev
                                    : [...prev, newTag].sort((a, b) =>
                                        a.name.localeCompare(b.name)
                                      );
                                });
                                setSelectedTags((prev) =>
                                  Array.from(
                                    new Set([...(prev || []), data.id])
                                  )
                                );
                                setTagFilter("");
                              }
                            } catch (err) {
                              console.error("Create tag failed", err);
                            }
                          }}
                        />
                      </div>
                    );
                  }}
                />
              );
            })()}
          </div>
          <div className="field col-12">
            <label className="block mb-2">Images (optional)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
            />
          </div>
        </div>

        <div className="flex justify-content-end gap-2 mt-3">
          <Button
            label="Cancel"
            className="p-button-text"
            onClick={() => {
              setIsAddOpen(false);
              resetForm();
            }}
          />
          <Button
            label="Create"
            icon="pi pi-check"
            onClick={async () => {
              if (!formValues.common_name || !formValues.scientific_name) {
                return alert("Common name and Scientific name are required");
              }
              try {
                const fd = new FormData();
                fd.append("common_name", formValues.common_name);
                fd.append("scientific_name", formValues.scientific_name);
                if (formValues.source) fd.append("source", formValues.source);
                if (formValues.general_info)
                  fd.append("general_info", formValues.general_info);
                if (selectedTags && selectedTags.length)
                  fd.append("tag_ids", JSON.stringify(selectedTags));
                files.forEach((file) => fd.append("images", file));
                const token = await getToken();
                const resp = await createSpecies(token, fd);
                if (resp?.success) {
                  setIsAddOpen(false);
                  resetForm();
                  setSelectedTags([]);
                  fetchSpecies();
                } else {
                  alert(resp?.message || "Failed to create species");
                }
              } catch (err) {
                console.error("Create species error:", err);
                alert("Error creating species");
              }
            }}
          />
        </div>
      </Dialog>

      <Dialog
        header="Rate Species"
        visible={ratingModal.open}
        style={{ width: "500px" }}
        modal
        onHide={() =>
          setRatingModal({
            open: false,
            speciesId: null,
            rating: 0,
            comment: "",
          })
        }
      >
        <div className="flex flex-column gap-3">
          <div>
            <span className="block mb-2">Your rating</span>
            <RatingStars
              value={ratingModal.rating}
              onSelect={(v) => setRatingModal((m) => ({ ...m, rating: v }))}
            />
          </div>
          <div>
            <span className="block mb-2">Add a review (optional)</span>
            <InputTextarea
              rows={4}
              value={ratingModal.comment}
              onChange={(e) =>
                setRatingModal((m) => ({ ...m, comment: e.target.value }))
              }
            />
          </div>
        </div>
        <div className="flex justify-content-end gap-2 mt-3">
          <Button
            label="Cancel"
            className="p-button-text"
            onClick={() =>
              setRatingModal({
                open: false,
                speciesId: null,
                rating: 0,
                comment: "",
              })
            }
          />
          <Button
            label="Save"
            icon="pi pi-check"
            onClick={async () => {
              if (!ratingModal.speciesId || ratingModal.rating <= 0) {
                return alert("Please select a rating");
              }
              try {
                const token = await getToken();
                const resp = await submitRating(token, {
                  speciesId: ratingModal.speciesId,
                  rating: ratingModal.rating,
                  comment: ratingModal.comment?.trim() || undefined,
                });
                if (resp?.success) {
                  setRatingModal({
                    open: false,
                    speciesId: null,
                    rating: 0,
                    comment: "",
                  });
                  await fetchSpecies();
                } else {
                  alert(resp?.message || "Failed to save rating");
                }
              } catch (err) {
                console.error("Save rating error:", err);
                alert("Error saving rating");
              }
            }}
          />
        </div>
      </Dialog>
    </div>
  );
}
