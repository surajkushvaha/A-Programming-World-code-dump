using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ProjectK.Models
{
    public class SharedAccess
    {
        [Key, Column(Order = 0)]
        [ForeignKey("Entity")]
        public string EntityId { get; set; } = string.Empty;

        [Key, Column(Order = 1)]
        [ForeignKey("User")]
        public string UserId { get; set; } = string.Empty;

        [Key, Column(Order = 2)]
        [ForeignKey("Role")]
        public string RoleId { get; set; } = string.Empty;

        public virtual EntitySystem? Entity { get; set; }
        public virtual Users? User { get; set; }
        public virtual Roles? Role { get; set; }
    }
}
