---
title: Lens Distortion
tags: [computer-vision, camera-geometry, calibration, lens-distortion, auto-captured]
draft: false
---
The [[Pinhole Camera and Perspective Projection]] model maps straight lines to straight lines. Real photographs depart from it in two very different ways, and both are called "distortion":

| | Optical distortion | Perspective distortion |
| - | ------------------ | ---------------------- |
| Cause | The **lens** bends rays away from the ideal pinhole path | The **camera-to-subject distance**: near things look much larger than far things |
| Effect | Straight lines bow (barrel or pincushion) | Lines stay straight, but sizes and depths look exaggerated or compressed |
| Fixed by calibration? | **Yes**: estimate the coefficients and undistort | **No**: only moving the camera changes it |

Focal length does not cause perspective distortion by itself. It only changes the **typical** shooting distance: a wide lens invites you to stand close, and a telephoto lens to stand far away.

## Field of View

For a full-frame sensor (36 mm wide), the horizontal field of view is

$$\text{FOV} = 2 \arctan\!\left(\frac{18}{f}\right)$$

| Focal length | Horizontal FOV | Class |
| ------------ | -------------- | ----- |
| 24 mm | about 74 degrees | Wide angle |
| 50 mm | about 40 degrees | Standard (close to the 43 mm sensor diagonal) |
| 200 mm | about 10 degrees | Telephoto |

## By Lens Type

### Wide angle

- **Barrel distortion:** straight lines near the frame edge bow outwards.
- **Edge stretching**, even in a perfect lens: a rectilinear projection $r = f \tan\theta$ elongates objects near the edge radially, by a factor of about $1/\cos\theta$ relative to their width. That is about 25% at $37^\circ$ off-axis and about 35% in the corners of a 24 mm frame, which is why faces at the edge of group photos look stretched.
- **Exaggerated depth** from standing close. **Example:** in a selfie taken at 30 cm, the nose is about 30 cm from the lens and the ears about 40 cm, so the nose is magnified $40/30 \approx 1.33$ times relative to the ears.
- **Converging verticals (keystoning):** tilting the camera up makes parallel vertical lines meet at a vanishing point.

### Standard (about 50 mm)

Close to the sensor diagonal, giving what looks like natural perspective with minimal distortion.

### Telephoto

- **Mild pincushion distortion:** straight lines bow inwards.
- **Compressed depth** from standing far away. **Example:** at 3 m, a nose at 3.0 m and ears at 3.1 m differ in magnification by only $3.1 / 3.0 \approx 1.03$, which is why 85 to 135 mm lenses are favoured for portraits.
- Distant backgrounds look large and close to the subject.
- Haze and heat shimmer in long-lens shots are atmospheric effects, not lens distortion.

## The Computer Vision Model

Optical distortion is modelled as a correction to the ideal normalized image point $(x, y)$, at distance $r$ from the principal point ([[Camera Projection Matrix]]):

$$\begin{aligned}
x_d &= x\,(1 + k_1 r^2 + k_2 r^4 + \dots) \\
y_d &= y\,(1 + k_1 r^2 + k_2 r^4 + \dots)
\end{aligned}$$

- $k_1 < 0$: **barrel**. $k_1 > 0$: **pincushion**. Mixed signs of $k_1$ and $k_2$ give **mustache** distortion (barrel in the centre, pincushion at the edges).
- **Tangential** terms model a lens that is not exactly parallel to the sensor.
- The coefficients are estimated during **calibration**, typically with Zhang's checkerboard method, together with the intrinsic matrix $K$.
- **Undistort first** before any step that assumes a pinhole camera. A homography maps straight lines to straight lines ([[Homographies and Perspective Warping]]), so bowed lines from an uncorrected lens cannot be aligned, and stitched panoramas show seams ([[Image Stitching]]).
- **Fisheye** lenses are not rectilinear at all: they use a different projection, for example the equidistant $r = f\theta$, which can cover 180 degrees or more.

Perspective distortion is not in this model: it is correct pinhole geometry, so calibration cannot remove it.

*Sources: [Distortion (optics) (Wikipedia)](https://en.wikipedia.org/wiki/Distortion_(optics)); [Perspective distortion (Wikipedia)](https://en.wikipedia.org/wiki/Perspective_distortion); Zhang, [A Flexible New Technique for Camera Calibration (2000)](https://www.microsoft.com/en-us/research/publication/a-flexible-new-technique-for-camera-calibration/).*

---
*Related:* [[Computer Vision MOC]], [[Pinhole Camera and Perspective Projection]], [[Camera Projection Matrix]], [[Homographies and Perspective Warping]], [[Cylindrical Warping]]
