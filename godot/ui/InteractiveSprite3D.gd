extends Sprite3D

# 自定义属性
@export var interactive_enabled: bool = true
@export var debug_mode: bool = true

# 平面尺寸
var plane_width: float = 1.0
var plane_height: float = 1.0

func _ready() -> void:
	# 设置碰撞检测
	setup_collision_detection()
	
	# 记录平面尺寸（基于缩放）
	plane_width = scale.x
	plane_height = scale.y
	
	if debug_mode:
		print("InteractiveSprite3D initialized - Size: (", plane_width, ", ", plane_height, ")")

func setup_collision_detection() -> void:
	# 确保Area3D存在
	var area = $Area3D
	if area:
		# 连接输入事件信号
		area.input_event.connect(_on_area_input_event)
		area.mouse_entered.connect(_on_mouse_entered)
		area.mouse_exited.connect(_on_mouse_exited)
		
		# 设置碰撞层和掩码
		area.collision_layer = 1
		area.collision_mask = 1

func _on_area_input_event(camera: Camera3D, event: InputEvent, position: Vector3, normal: Vector3, shape_idx: int) -> void:
	if not interactive_enabled:
		return
	
	if event is InputEventMouseButton and event.pressed:
		# 计算2D坐标
		var local_2d_coords = convert_3d_to_2d_coordinates(position)
		
		# 在控制台输出交点信息
		print("Ray intersection detected!")
		print("3D Position: ", position)
		print("2D Coordinates on plane: ", local_2d_coords)
		print("Normal: ", normal)
		print("Shape Index: ", shape_idx)
		
		# 触发自定义信号（如果需要）
		emit_ray_intersection(local_2d_coords, position)

func _on_mouse_entered() -> void:
	if debug_mode and interactive_enabled:
		print("Mouse entered InteractiveSprite3D")

func _on_mouse_exited() -> void:
	if debug_mode and interactive_enabled:
		print("Mouse exited InteractiveSprite3D")

func convert_3d_to_2d_coordinates(world_position: Vector3) -> Vector2:
	# 将世界坐标转换为相对于Sprite3D的局部坐标
	var local_position = to_local(world_position)
	
	# 将局部3D坐标转换为2D平面坐标
	# Sprite3D的局部坐标系：中心为(0,0)，范围为(-0.5,-0.5)到(0.5,0.5)
	var x_2d = (local_position.x / plane_width) + 0.5
	var y_2d = (local_position.y / plane_height) + 0.5
	
	# 确保坐标在[0,1]范围内
	x_2d = clamp(x_2d, 0.0, 1.0)
	y_2d = clamp(y_2d, 0.0, 1.0)
	
	return Vector2(x_2d, y_2d)

func emit_ray_intersection(local_2d_coords: Vector2, world_position: Vector3) -> void:
	# 这里可以发出自定义信号，供其他节点使用
	if debug_mode:
		print("Emit ray intersection at 2D: ", local_2d_coords, " | 3D: ", world_position)

# 公共方法：启用/禁用交互
func set_interactive_enabled(enabled: bool) -> void:
	interactive_enabled = enabled
	if debug_mode:
		print("InteractiveSprite3D interactive: ", enabled)

# 公共方法：设置调试模式
func set_debug_mode(enabled: bool) -> void:
	debug_mode = enabled

# 公共方法：手动触发射线检测（用于程序化测试）
func simulate_ray_intersection(test_position: Vector3) -> void:
	var local_2d_coords = convert_3d_to_2d_coordinates(test_position)
	print("Simulated ray intersection at 2D: ", local_2d_coords)
	emit_ray_intersection(local_2d_coords, test_position)
