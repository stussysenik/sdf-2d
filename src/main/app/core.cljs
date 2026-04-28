(ns app.core
  (:require
   ["react-dom/client" :as ReactDOM]
   ["../shared/react/sdf-viewport.js" :default SdfViewport]
   [uix.core :refer [$ defui]]))

(defonce root* (atom nil))

(def signal-cards
  [{:eyebrow "field score"
    :title "Contour unions stay visible while the layout remains clean."
    :detail "The card system is plain CSS grid and flexbox, but the live surface carries the theatrical weight."
    :accent "var(--color-accent-lime)"}
   {:eyebrow "interaction idea"
    :title "Let the pointer reposition energy instead of moving DOM furniture."
    :detail "The motion feels expressive because the page keeps its composure while the shader responds instantly."
    :accent "var(--color-accent-ice)"}
   {:eyebrow "stack choice"
    :title "ClojureScript composes the shell, Zig shapes the math, Pixi paints the scene."
    :detail "Each layer has a small job, so the experiment reads as one surface rather than five disconnected technologies."
    :accent "var(--color-accent-ember)"}])

(def metric-strip
  [{:label "frame target" :value "60 fps"}
   {:label "layout" :value "grid + flex"}
   {:label "storybook" :value "ready"}])

(def viewport-metrics
  #js [{:label "blend radius" :value "0.14" :tone "lime"}
       {:label "pointer lock" :value "46 ms" :tone "ice"}
       {:label "field memory" :value "stateless" :tone "ember"}])

(defui signal-card [{:keys [eyebrow title detail accent]}]
  ($ :article
     {:className "signal-card"
      :style #js {"--card-accent" accent}}
     ($ :p {:className "signal-eyebrow"} eyebrow)
     ($ :h3 {:className "signal-title"} title)
     ($ :p {:className "signal-detail"} detail)))

(defui metric-item [{:keys [label value]}]
  ($ :div
     {:className "metric-item"}
     ($ :span {:className "metric-label"} label)
     ($ :strong {:className "metric-value"} value)))

(defonce gallery-idx* (atom 0))

(def gallery-scenes
  [{:label "Subtle Pulse"
    :caption "A gentle contour oscillation focused on soft blending and low-frequency motion."
    :mode "pulse" :intensity 0.58 :softness 0.42 :bloom 0.35
    :metrics #js [{:label "blend radius" :value "0.14" :tone "lime"}
                 {:label "pointer lock" :value "46 ms" :tone "ice"}
                 {:label "field memory" :value "stateless" :tone "ember"}]}
   {:label "High Energy"
    :caption "Aggressive orbit mode with high bloom and intensity, creating a theatrical glow."
    :mode "orbit" :intensity 0.85 :softness 0.25 :bloom 0.78
    :metrics #js [{:label "active mode" :value "orbit" :tone "ember"}
                 {:label "glow level" :value "0.78" :tone "lime"}
                 {:label "frame rate" :value "60 fps" :tone "ice"}]}
   {:label "Sharp Contours"
    :caption "A clinical, high-contrast drift mode with minimal softness for technical visualization."
    :mode "drift" :intensity 0.72 :softness 0.12 :bloom 0.45
    :metrics #js [{:label "edge sharp" :value "0.12" :tone "ice"}
                 {:label "drift speed" :value "1.35" :tone "ember"}
                 {:label "precision" :value "32-bit" :tone "lime"}]}])

(defui gallery-nav []
  (let [idx (uix.core/use-atom gallery-idx*)]
    ($ :div {:className "gallery-nav"}
       ($ :button
          {:className "gallery-arrow"
           :onClick #(swap! gallery-idx* (fn [i] (if (pos? i) (dec i) (dec (count gallery-scenes)))))}
          "←")
       ($ :div {:className "gallery-dots"}
          (map-indexed
           (fn [i _]
             ($ :span
                {:key i
                 :className (str "gallery-dot" (when (= i idx) " active"))
                 :onClick #(reset! gallery-idx* i)}))
           gallery-scenes))
       ($ :button
          {:className "gallery-arrow"
           :onClick #(swap! gallery-idx* (fn [i] (mod (inc i) (count gallery-scenes))))}
          "→"))))

(defui app-shell []
  (let [idx (uix.core/use-atom gallery-idx*)
        scene (get gallery-scenes idx)]
    ($ :main
       {:className "page-shell"}
       ($ :section
          {:className "hero-grid"}
          ($ :div
             {:className "hero-copy"}
             ($ :p {:className "hero-kicker"} "Digital Materiality")
             ($ :h1
                {:className "hero-title"}
                "High performance field math.")
             ($ :p
                {:className "hero-body"}
                "Oxc-inspired minimal aesthetics meet Zig-powered signed distance fields. 
                 Move your cursor to interact with the material. 
                 The stage remains stable while the math responds instantly."))
          ($ :div
             {:className "hero-stage-wrap"}
             ($ :div {:className "gallery-viewport-wrap"}
                ($ SdfViewport
                   {:label (:label scene)
                    :caption (:caption scene)
                    :metrics (:metrics scene)
                    :mode (:mode scene)
                    :intensity (:intensity scene)
                    :softness (:softness scene)
                    :bloom (:bloom scene)})
                ($ gallery-nav))))
       ($ :section
          {:className "footer-note"}
          ($ :p nil "Built with UIX, Zig WASM, and PixiJS.")))))

(defn mount! []
  (let [container (.getElementById js/document "app")]
    (when container
      (when-not @root*
        (reset! root* (.createRoot ReactDOM container)))
      (.render @root* ($ app-shell)))))

(defn ^:export init []
  (mount!))

(defn ^:dev/after-load reload! []
  (mount!))
