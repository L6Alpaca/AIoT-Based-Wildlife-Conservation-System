#include "PF_Servo.h"

int img_width = 640, img_height = 640;
float fov_h = 90.0, fov_v = 90.0;
float angle_per_pixel_h = fov_h / img_width;
float angle_per_pixel_v = fov_v / img_height;

double positionx_to_angle(double position)
{
    if (fabs(angle_per_pixel_h*position)<0.5)return 0;
    return angle_per_pixel_h*position;
}

double positiony_to_angle(double position)
{
    if (fabs(angle_per_pixel_v*position)<0.5)return 0;
    return angle_per_pixel_v*position;
}
